import type { z } from "zod";
import { AppError, ensure } from "../domain/errors";
import { validateWindows, type Window } from "../domain/scheduling";
import { weekday } from "../domain/time";
import type { Exception, Gym, Hours, User } from "../lib/types";
import { requireAdmin } from "./auth";
import { atomic, guardStatement, gymIntegrityPredicate } from "./integrity";
import { gymSchema, gymPatchSchema } from "./contracts";
import {
  all,
  audit,
  one,
  statement,
  toGym,
  type Database,
  type Row,
} from "./db";

export async function getGym(db: Database, id: string): Promise<Gym> {
  const row = await one(db, "SELECT * FROM gyms WHERE id=?", [id]);
  ensure(row, "NOT_FOUND", "Ginásio não encontrado.", 404);
  return toGym(row);
}
export async function listGyms(
  db: Database,
  user: User,
  search: string,
  active: string,
): Promise<Gym[]> {
  const filters = ["(name LIKE ? OR address LIKE ?)"];
  const values: unknown[] = [`%${search}%`, `%${search}%`];
  if (user.role !== "ADMIN" || active === "true") filters.push("active=1");
  else if (active === "false") filters.push("active=0");
  return (
    await all(
      db,
      `SELECT * FROM gyms WHERE ${filters.join(" AND ")} ORDER BY name LIMIT 500`,
      values,
    )
  ).map(toGym);
}
export async function saveGym(
  db: Database,
  user: User,
  data: z.infer<typeof gymSchema> | z.infer<typeof gymPatchSchema>,
  now: number,
  id?: string,
): Promise<Gym> {
  requireAdmin(user);
  const existing = id ? await getGym(db, id) : null;
  if (existing)
    ensure(
      "version" in data && data.version === existing.version,
      "STALE_VERSION",
      "O ginásio foi alterado. Atualize antes de salvar.",
      409,
    );
  const merged = { ...existing, ...data } as Record<string, unknown>;
  delete merged.id;
  delete merged.version;
  const clean = gymSchema.parse(merged);
  const gymId = id ?? crypto.randomUUID();
  const values = [
    clean.name,
    clean.description,
    clean.address,
    clean.capacity,
    JSON.stringify([...new Set(clean.sports)]),
    JSON.stringify([...new Set(clean.resources)]),
    clean.timezone,
    Number(clean.active),
    JSON.stringify([...new Set(clean.durations)].sort((a, b) => a - b)),
    clean.minLeadMinutes,
    clean.maxLeadDays,
    clean.cancelLeadMinutes,
    now,
  ];
  const query = existing
    ? statement(
        db,
        "UPDATE gyms SET name=?,description=?,address=?,capacity=?,sports=?,resources=?,timezone=?,active=?,durations=?,min_lead_minutes=?,max_lead_days=?,cancel_lead_minutes=?,updated_at=?,version=CASE WHEN version=? THEN version+1 ELSE -1 END WHERE id=? RETURNING *",
        [...values, existing.version, gymId],
      )
    : statement(
        db,
        "INSERT INTO gyms(name,description,address,capacity,sports,resources,timezone,active,durations,min_lead_minutes,max_lead_days,cancel_lead_minutes,updated_at,id,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING *",
        [...values, gymId, now],
      );
  const result = await commitGym(db, gymId, (existing?.version ?? 0) + 1, now, [
    query,
    audit(db, user.id, "gym", gymId, existing ? "UPDATED" : "CREATED", now),
  ]);
  ensure(
    result[0].results.length,
    "STALE_VERSION",
    "O ginásio foi alterado por outro administrador.",
    409,
  );
  return toGym(result[0].results[0]);
}
export async function deleteGym(
  db: Database,
  user: User,
  id: string,
  version: number,
  now: number,
): Promise<void> {
  requireAdmin(user);
  const gym = await getGym(db, id);
  ensure(
    gym.version === version,
    "STALE_VERSION",
    "Atualize o ginásio antes de excluir.",
    409,
  );
  ensure(
    !(await one(db, "SELECT id FROM entries WHERE gym_id=? LIMIT 1", [id])),
    "HAS_HISTORY",
    "Este ginásio possui histórico. Use a inativação.",
    409,
  );
  const guardId = crypto.randomUUID();
  await atomic(
    db,
    [
      guardStatement(
        db,
        guardId,
        "EXISTS(SELECT 1 FROM gyms WHERE id=? AND version=?) AND NOT EXISTS(SELECT 1 FROM entries WHERE gym_id=?)",
        [id, version, id],
      ),
      statement(db, "DELETE FROM gyms WHERE id=?", [id]),
      audit(db, user.id, "gym", id, "DELETED", now),
    ],
    [guardId],
    new AppError(
      "DELETE_CONFLICT",
      "O ginásio mudou ou recebeu um agendamento. Atualize antes de excluir.",
      409,
    ),
  );
}
export async function getHours(db: Database, id: string): Promise<Hours[]> {
  return all<Hours>(
    db,
    "SELECT weekday,opens,closes FROM weekly_hours WHERE gym_id=? ORDER BY weekday,opens",
    [id],
  );
}
function toException(row: Row): Exception {
  return {
    id: String(row.id),
    gymId: String(row.gym_id),
    date: String(row.date),
    closed: !!row.closed,
    windows: JSON.parse(String(row.windows)),
    reason: String(row.reason),
  };
}
export async function getExceptions(
  db: Database,
  id: string,
): Promise<Exception[]> {
  return (
    await all(
      db,
      "SELECT * FROM date_exceptions WHERE gym_id=? ORDER BY date DESC LIMIT 500",
      [id],
    )
  ).map(toException);
}
export async function windowsFor(
  db: Database,
  gymId: string,
  date: string,
): Promise<Window[]> {
  const exception = await one(
    db,
    "SELECT * FROM date_exceptions WHERE gym_id=? AND date=?",
    [gymId, date],
  );
  if (exception)
    return exception.closed ? [] : JSON.parse(String(exception.windows));
  return all<Window>(
    db,
    "SELECT opens,closes FROM weekly_hours WHERE gym_id=? AND weekday=? ORDER BY opens",
    [gymId, weekday(date)],
  );
}
export async function saveHours(
  db: Database,
  user: User,
  id: string,
  version: number,
  hours: Hours[],
  now: number,
): Promise<Gym> {
  requireAdmin(user);
  const gym = await getGym(db, id);
  ensure(
    gym.version === version,
    "STALE_VERSION",
    "O funcionamento foi alterado. Atualize a página.",
    409,
  );
  for (let day = 0; day < 7; day++)
    validateWindows(hours.filter((h) => h.weekday === day));
  // Version and final reservation checks execute in one atomic transaction.
  const queries = [
    statement(
      db,
      "UPDATE gyms SET updated_at=?,version=CASE WHEN version=? THEN version+1 ELSE -1 END WHERE id=? RETURNING id",
      [now, version, id],
    ),
    statement(
      db,
      "DELETE FROM weekly_hours WHERE gym_id=? AND EXISTS(SELECT 1 FROM gyms WHERE id=? AND version=?)",
      [id, id, version + 1],
    ),
    ...hours.map((h) =>
      statement(
        db,
        "INSERT INTO weekly_hours(id,gym_id,weekday,opens,closes) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM gyms WHERE id=? AND version=?)",
        [
          crypto.randomUUID(),
          id,
          h.weekday,
          h.opens,
          h.closes,
          id,
          version + 1,
        ],
      ),
    ),
    statement(db, "UPDATE gyms SET updated_at=? WHERE id=? AND version=?", [
      now,
      id,
      version + 1,
    ]),
    audit(db, user.id, "gym", id, "HOURS_UPDATED", now),
  ];
  const results = await commitGym(db, id, version + 1, now, queries);
  ensure(
    results[0].results.length,
    "STALE_VERSION",
    "O funcionamento foi alterado por outra pessoa.",
    409,
  );
  return getGym(db, id);
}
export async function saveException(
  db: Database,
  user: User,
  gymId: string,
  data: {
    date: string;
    closed: boolean;
    windows: Window[];
    reason: string;
    version: number;
  },
  now: number,
): Promise<Gym> {
  requireAdmin(user);
  const gym = await getGym(db, gymId);
  ensure(
    gym.version === data.version,
    "STALE_VERSION",
    "Atualize a configuração antes de salvar.",
    409,
  );
  validateWindows(data.windows);
  ensure(
    data.closed ? data.windows.length === 0 : data.windows.length > 0,
    "INVALID_HOURS",
    "Informe períodos para abertura, ou escolha fechado com períodos vazios.",
  );
  const results = await commitGym(db, gymId, data.version + 1, now, [
    statement(
      db,
      "UPDATE gyms SET updated_at=?,version=CASE WHEN version=? THEN version+1 ELSE -1 END WHERE id=? RETURNING id",
      [now, data.version, gymId],
    ),
    statement(
      db,
      "INSERT INTO date_exceptions(id,gym_id,date,closed,windows,reason) SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM gyms WHERE id=? AND version=?) ON CONFLICT(gym_id,date) DO UPDATE SET closed=excluded.closed,windows=excluded.windows,reason=excluded.reason",
      [
        crypto.randomUUID(),
        gymId,
        data.date,
        Number(data.closed),
        JSON.stringify(data.windows),
        data.reason,
        gymId,
        data.version + 1,
      ],
    ),
    statement(db, "UPDATE gyms SET updated_at=? WHERE id=? AND version=?", [
      now,
      gymId,
      data.version + 1,
    ]),
    audit(db, user.id, "gym", gymId, "EXCEPTION_SAVED", now, {
      date: data.date,
    }),
  ]);
  ensure(
    results[0].results.length,
    "STALE_VERSION",
    "O ginásio foi alterado por outra pessoa.",
    409,
  );
  return getGym(db, gymId);
}
export async function deleteException(
  db: Database,
  user: User,
  gymId: string,
  exceptionId: string,
  version: number,
  now: number,
): Promise<Gym> {
  requireAdmin(user);
  ensure(
    await one(db, "SELECT id FROM date_exceptions WHERE id=? AND gym_id=?", [
      exceptionId,
      gymId,
    ]),
    "NOT_FOUND",
    "Exceção não encontrada.",
    404,
  );
  const results = await commitGym(db, gymId, version + 1, now, [
    statement(
      db,
      "UPDATE gyms SET updated_at=?,version=CASE WHEN version=? THEN version+1 ELSE -1 END WHERE id=? RETURNING id",
      [now, version, gymId],
    ),
    statement(
      db,
      "DELETE FROM date_exceptions WHERE id=? AND gym_id=? AND EXISTS(SELECT 1 FROM gyms WHERE id=? AND version=?)",
      [exceptionId, gymId, gymId, version + 1],
    ),
    statement(db, "UPDATE gyms SET updated_at=? WHERE id=? AND version=?", [
      now,
      gymId,
      version + 1,
    ]),
    audit(db, user.id, "gym", gymId, "EXCEPTION_DELETED", now),
  ]);
  ensure(
    results[0].results.length,
    "STALE_VERSION",
    "Atualize a configuração antes de excluir.",
    409,
  );
  return getGym(db, gymId);
}

async function commitGym(
  db: Database,
  gymId: string,
  expectedVersion: number,
  now: number,
  queries: D1PreparedStatement[],
): Promise<D1Result<Row>[]> {
  const id = crypto.randomUUID();
  return atomic<Row>(
    db,
    [
      ...queries,
      guardStatement(db, id, gymIntegrityPredicate(), [
        gymId,
        expectedVersion,
        gymId,
        Math.floor(now / 1000),
      ]),
    ],
    [id],
    new AppError(
      "FUTURE_BOOKINGS",
      "A configuração foi alterada ou invalidaria reservas futuras. Atualize, cancele ou remarque antes.",
      409,
    ),
  );
}
