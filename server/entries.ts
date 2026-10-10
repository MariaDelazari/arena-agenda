import { AppError, ensure } from "../domain/errors";
import {
  validateBooking,
  validateInterval,
  type Interval,
} from "../domain/scheduling";
import { isValidDate, localToEpoch, parseTime } from "../domain/time";
import type { Availability, Entry, Slot, User } from "../lib/types";
import { digest, requireAdmin } from "./auth";
import { all, audit, one, statement, type Database, type Row } from "./db";
import { getGym, windowsFor } from "./gyms";
import { atomic, guardStatement, insertOccupations } from "./integrity";

type BookingData = {
  gymId: string;
  date: string;
  start: string;
  duration: number;
  title: string;
  notes: string;
  requestKey: string;
};
type BlockData = Omit<BookingData, "duration"> & { end: string };
const entrySelect =
  "SELECT e.*,g.name AS gym_name,u.name AS user_name,COALESCE(t.timezone,g.timezone) AS timezone FROM entries e JOIN gyms g ON g.id=e.gym_id JOIN users u ON u.id=e.user_id LEFT JOIN entry_timezones t ON t.entry_id=e.id";
export function toEntry(row: Row, now: number): Entry {
  return {
    id: String(row.id),
    gymId: String(row.gym_id),
    gymName: String(row.gym_name),
    timezone: String(row.timezone),
    userId: String(row.user_id),
    userName: String(row.user_name),
    kind: row.kind as Entry["kind"],
    date: String(row.date),
    starts: Number(row.starts),
    ends: Number(row.ends),
    status:
      row.status === "CANCELLED"
        ? "CANCELLED"
        : Number(row.end_epoch) * 1000 <= now
          ? "COMPLETED"
          : "CONFIRMED",
    title: String(row.title),
    notes: String(row.notes),
    version: Number(row.version),
    startEpoch: Number(row.start_epoch),
    endEpoch: Number(row.end_epoch),
  };
}
export async function getEntry(
  db: Database,
  user: User,
  id: string,
  now: number,
): Promise<Entry> {
  const row = await one(db, `${entrySelect} WHERE e.id=?`, [id]);
  ensure(row, "NOT_FOUND", "Agendamento não encontrado.", 404);
  ensure(
    user.role === "ADMIN" ||
      (row.user_id === user.id && row.kind === "BOOKING"),
    "FORBIDDEN",
    "Você não tem acesso a este agendamento.",
    403,
  );
  return toEntry(row, now);
}
export async function listEntries(
  db: Database,
  user: User,
  filters: URLSearchParams,
  now: number,
): Promise<Entry[]> {
  const kind = filters.get("kind") === "BLOCK" ? "BLOCK" : "BOOKING";
  if (kind === "BLOCK") requireAdmin(user);
  const conditions = ["e.kind=?"];
  const values: unknown[] = [kind];
  if (user.role !== "ADMIN" || filters.get("mine") === "true") {
    conditions.push("e.user_id=?");
    values.push(user.id);
  }
  for (const [param, column] of [
    ["gymId", "e.gym_id"],
    ["date", "e.date"],
  ])
    if (filters.get(param)) {
      conditions.push(`${column}=?`);
      values.push(filters.get(param));
    }
  const status = filters.get("status");
  if (status === "CANCELLED") conditions.push("e.status='CANCELLED'");
  else if (status === "COMPLETED") {
    conditions.push("e.status='CONFIRMED' AND e.end_epoch<=?");
    values.push(Math.floor(now / 1000));
  } else if (status === "CONFIRMED") {
    conditions.push("e.status='CONFIRMED' AND e.end_epoch>?");
    values.push(Math.floor(now / 1000));
  }
  if (filters.get("q")) {
    conditions.push("(e.title LIKE ? OR g.name LIKE ? OR u.name LIKE ?)");
    const q = `%${filters.get("q")}%`;
    values.push(q, q, q);
  }
  return (
    await all(
      db,
      `${entrySelect} WHERE ${conditions.join(" AND ")} ORDER BY e.date DESC,e.starts DESC LIMIT 500`,
      values,
    )
  ).map((r) => toEntry(r, now));
}
async function occupiedFor(
  db: Database,
  id: string,
  date: string,
): Promise<Interval[]> {
  return all<Interval>(
    db,
    "SELECT id,starts,ends,kind FROM entries WHERE gym_id=? AND date=? AND status='CONFIRMED'",
    [id, date],
  );
}
async function validateData(
  db: Database,
  user: User,
  data: BookingData | BlockData,
  kind: Entry["kind"],
  now: number,
  excludeId?: string,
) {
  const gym = await getGym(db, data.gymId);
  const starts = parseTime(data.start);
  if (kind === "BOOKING") {
    const result = validateBooking(
      { date: data.date, starts, duration: (data as BookingData).duration },
      gym,
      await windowsFor(db, gym.id, data.date),
      await occupiedFor(db, gym.id, data.date),
      now,
      excludeId,
    );
    return { gym, starts, ...result };
  }
  requireAdmin(user);
  ensure(gym.active, "GYM_INACTIVE", "O ginásio está inativo.", 409);
  const ends = parseTime((data as BlockData).end, true);
  validateInterval(starts, ends);
  const startEpoch = localToEpoch(data.date, starts, gym.timezone);
  const endEpoch = localToEpoch(data.date, ends, gym.timezone);
  ensure(
    startEpoch * 1000 > now,
    "ENTRY_STARTED",
    "Escolha um bloqueio futuro.",
    409,
  );
  ensure(
    endEpoch - startEpoch === (ends - starts) * 60,
    "TIMEZONE_TRANSITION",
    "O bloqueio atravessa uma mudança de fuso.",
  );
  const conflict = (await occupiedFor(db, gym.id, data.date)).find(
    (o) => o.id !== excludeId && starts < o.ends && o.starts < ends,
  );
  ensure(
    !conflict,
    "SLOT_CONFLICT",
    "O bloqueio conflita com uma reserva ou outro bloqueio. Cancele ou remarque antes.",
    409,
  );
  return { gym, starts, ends, startEpoch, endEpoch };
}
export async function createEntry(
  db: Database,
  user: User,
  data: BookingData | BlockData,
  kind: Entry["kind"],
  now: number,
): Promise<Entry> {
  if (kind === "BLOCK") requireAdmin(user);
  const payloadHash = await digest(JSON.stringify({ kind, ...data }));
  const previous = await one(
    db,
    `${entrySelect} WHERE e.user_id=? AND e.request_key=?`,
    [user.id, data.requestKey],
  );
  if (previous) {
    ensure(
      previous.payload_hash === payloadHash,
      "IDEMPOTENCY_MISMATCH",
      "Esta confirmação já foi usada com outros dados.",
      409,
    );
    return toEntry(previous, now);
  }
  const v = await validateData(db, user, data, kind, now);
  const id = crypto.randomUUID();
  const guardId = crypto.randomUUID();
  await atomic(
    db,
    [
      entryCommitGuard(
        db,
        guardId,
        user.id,
        v.gym.id,
        v.gym.version,
        v.gym.timezone,
        v.startEpoch,
        kind,
      ),
      statement(
        db,
        "INSERT INTO entries(id,gym_id,user_id,kind,date,starts,ends,start_epoch,end_epoch,title,notes,policy_version,request_key,payload_hash,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id,request_key) DO NOTHING",
        [
          id,
          data.gymId,
          user.id,
          kind,
          data.date,
          v.starts,
          v.ends,
          v.startEpoch,
          v.endEpoch,
          data.title,
          data.notes,
          v.gym.version,
          data.requestKey,
          payloadHash,
          now,
          now,
        ],
      ),
      statement(
        db,
        "INSERT INTO entry_timezones(entry_id,timezone) SELECT id,? FROM entries WHERE id=? ON CONFLICT(entry_id) DO UPDATE SET timezone=excluded.timezone",
        [v.gym.timezone, id],
      ),
      insertOccupations(db, id),
      statement(
        db,
        "INSERT INTO audit_events(id,actor_id,entity_type,entity_id,action,details,created_at) SELECT ?,?,'entry',?,'CREATED',?,? WHERE EXISTS(SELECT 1 FROM entries WHERE id=?)",
        [
          crypto.randomUUID(),
          user.id,
          id,
          JSON.stringify({
            gymId: data.gymId,
            date: data.date,
            starts: v.starts,
            ends: v.ends,
            timezone: v.gym.timezone,
            title: data.title,
          }),
          now,
          id,
        ],
      ),
    ],
    [guardId],
    new AppError(
      "STALE_POLICY",
      "A disponibilidade ou a política mudou. Consulte novamente os horários.",
      409,
    ),
  );
  const row = (await one(
    db,
    `${entrySelect} WHERE e.user_id=? AND e.request_key=?`,
    [user.id, data.requestKey],
  ))!;
  ensure(
    row.payload_hash === payloadHash,
    "IDEMPOTENCY_MISMATCH",
    "Esta confirmação já foi usada com outros dados.",
    409,
  );
  return toEntry(row, now);
}
export async function editEntry(
  db: Database,
  user: User,
  id: string,
  data:
    | (Omit<BookingData, "requestKey"> & { version: number })
    | (Omit<BlockData, "requestKey"> & { version: number }),
  now: number,
): Promise<Entry> {
  const entry = await getEntry(db, user, id, now);
  ensure(
    entry.status === "CONFIRMED" && entry.startEpoch * 1000 > now,
    "ENTRY_LOCKED",
    "Somente agendamentos futuros e confirmados podem ser editados.",
    409,
  );
  ensure(
    entry.version === data.version,
    "STALE_VERSION",
    "O agendamento foi alterado. Atualize a página.",
    409,
  );
  const v = await validateData(
    db,
    user,
    { ...data, requestKey: crypto.randomUUID() },
    entry.kind,
    now,
    id,
  );
  const guardId = crypto.randomUUID();
  const entryGuardId = crypto.randomUUID();
  await atomic(
    db,
    [
      entryCommitGuard(
        db,
        guardId,
        user.id,
        v.gym.id,
        v.gym.version,
        v.gym.timezone,
        v.startEpoch,
        entry.kind,
      ),
      guardStatement(
        db,
        entryGuardId,
        "EXISTS(SELECT 1 FROM entries WHERE id=? AND version=? AND status='CONFIRMED' AND start_epoch>CAST(strftime('%s','now') AS INTEGER))",
        [id, data.version],
      ),
      statement(db, "DELETE FROM occupied_slots WHERE entry_id=?", [id]),
      statement(
        db,
        "UPDATE entries SET gym_id=?,date=?,starts=?,ends=?,start_epoch=?,end_epoch=?,title=?,notes=?,policy_version=?,updated_at=?,version=CASE WHEN version=? THEN version+1 ELSE -1 END WHERE id=?",
        [
          data.gymId,
          data.date,
          v.starts,
          v.ends,
          v.startEpoch,
          v.endEpoch,
          data.title,
          data.notes,
          v.gym.version,
          now,
          data.version,
          id,
        ],
      ),
      statement(
        db,
        "INSERT INTO entry_timezones(entry_id,timezone) SELECT id,? FROM entries WHERE id=? ON CONFLICT(entry_id) DO UPDATE SET timezone=excluded.timezone",
        [v.gym.timezone, id],
      ),
      insertOccupations(db, id),
      audit(db, user.id, "entry", id, "UPDATED", now, {
        before: {
          gymId: entry.gymId,
          date: entry.date,
          starts: entry.starts,
          ends: entry.ends,
          timezone: entry.timezone,
          title: entry.title,
        },
        after: {
          gymId: data.gymId,
          date: data.date,
          starts: v.starts,
          ends: v.ends,
          timezone: v.gym.timezone,
          title: data.title,
        },
      }),
    ],
    [guardId, entryGuardId],
    new AppError(
      "STALE_VERSION",
      "O registro ou a disponibilidade mudou. Atualize antes de salvar.",
      409,
    ),
  );
  return getEntry(db, user, id, now);
}
export async function cancelEntry(
  db: Database,
  user: User,
  id: string,
  version: number,
  now: number,
): Promise<Entry> {
  const entry = await getEntry(db, user, id, now);
  if (entry.status === "CANCELLED") return entry;
  ensure(
    entry.startEpoch * 1000 > now,
    "ENTRY_LOCKED",
    "Agendamentos iniciados não podem ser cancelados.",
    409,
  );
  const gym = await getGym(db, entry.gymId);
  ensure(
    user.role === "ADMIN" ||
      entry.startEpoch * 1000 >= now + gym.cancelLeadMinutes * 60000,
    "CANCEL_LEAD",
    "A antecedência mínima de cancelamento foi ultrapassada.",
    409,
  );
  const guardId = crypto.randomUUID();
  await atomic(
    db,
    [
      guardStatement(
        db,
        guardId,
        "EXISTS(SELECT 1 FROM entries e JOIN gyms g ON g.id=e.gym_id WHERE e.id=? AND e.version=? AND e.status='CONFIRMED' AND e.start_epoch>CAST(strftime('%s','now') AS INTEGER) AND (?=1 OR e.start_epoch>=CAST(strftime('%s','now') AS INTEGER)+g.cancel_lead_minutes*60))",
        [id, version, Number(user.role === "ADMIN")],
      ),
      statement(db, "DELETE FROM occupied_slots WHERE entry_id=?", [id]),
      statement(
        db,
        "UPDATE entries SET status='CANCELLED',updated_at=?,version=CASE WHEN version=? THEN version+1 ELSE -1 END WHERE id=?",
        [now, version, id],
      ),
      audit(db, user.id, "entry", id, "CANCELLED", now, {
        date: entry.date,
        starts: entry.starts,
        ends: entry.ends,
        timezone: entry.timezone,
      }),
    ],
    [guardId],
    new AppError(
      "ENTRY_LOCKED",
      "O registro mudou ou o prazo de cancelamento foi ultrapassado.",
      409,
    ),
  );
  return getEntry(db, user, id, now);
}
export async function availability(
  db: Database,
  user: User,
  gymId: string,
  date: string,
  duration: number,
  now: number,
  excludeId?: string,
): Promise<Availability> {
  ensure(isValidDate(date), "INVALID_DATE", "Data inválida.");
  const gym = await getGym(db, gymId);
  ensure(
    gym.durations.includes(duration),
    "INVALID_DURATION",
    "Escolha uma duração permitida.",
  );
  if (excludeId) await getEntry(db, user, excludeId, now);
  const hours = await windowsFor(db, gymId, date);
  const occupied = await occupiedFor(db, gymId, date);
  const slots: Slot[] = Array.from({ length: 48 }, (_, i) => {
    const minute = i * 30;
    try {
      validateBooking(
        { date, starts: minute, duration },
        gym,
        hours,
        occupied,
        now,
        excludeId,
      );
      return { minute, state: "available", reason: "Disponível" };
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      return {
        minute,
        state:
          e.code === "BLOCKED"
            ? "blocked"
            : e.code === "SLOT_CONFLICT"
              ? "occupied"
              : "unavailable",
        reason: e.message,
      };
    }
  });
  return { date, duration, timezone: gym.timezone, slots, hours };
}
export async function entryHistory(
  db: Database,
  user: User,
  id: string,
  now: number,
): Promise<Row[]> {
  await getEntry(db, user, id, now);
  return all(
    db,
    "SELECT a.action,a.details,a.created_at,u.name AS actor_name FROM audit_events a JOIN users u ON u.id=a.actor_id WHERE entity_type='entry' AND entity_id=? ORDER BY a.created_at",
    [id],
  );
}

function entryCommitGuard(
  db: Database,
  id: string,
  userId: string,
  gymId: string,
  version: number,
  timezone: string,
  startEpoch: number,
  kind: Entry["kind"],
): D1PreparedStatement {
  return guardStatement(
    db,
    id,
    "EXISTS(SELECT 1 FROM gyms g WHERE g.id=? AND g.version=? AND g.active=1 AND g.timezone=? AND ? >= CAST(strftime('%s','now') AS INTEGER) + CASE WHEN ?='BOOKING' THEN g.min_lead_minutes*60 ELSE 0 END AND (?='BLOCK' OR ? <= CAST(strftime('%s','now') AS INTEGER)+g.max_lead_days*86400)) AND EXISTS(SELECT 1 FROM users WHERE id=? AND active=1)",
    [gymId, version, timezone, startEpoch, kind, kind, startEpoch, userId],
  );
}
