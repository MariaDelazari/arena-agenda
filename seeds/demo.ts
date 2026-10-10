import { hash } from "bcryptjs";
import { addDays, localDate, weekday } from "../domain/time";
import type { User } from "../lib/types";
import { audit, one, statement, toUser, type Database } from "../server/db";
import { createEntry } from "../server/entries";
import { saveException, saveGym, saveHours } from "../server/gyms";
import { SEED_ADMIN } from "./admin";

export const DEMO_PASSWORD = "123456";

export const DEMO_USERS = [
  { name: "João Silva", email: "joao@example.com", phone: "(11) 98888-0001" },
  { name: "Maria Souza", email: "maria@example.com", phone: "(11) 98888-0002" },
] as const;

const TIMEZONE = "America/Sao_Paulo";
const WEEKDAYS = [1, 2, 3, 4, 5];
const WEEKEND = [0, 6];

const DEMO_GYMS = [
  {
    gym: {
      name: "Ginásio Central",
      description:
        "Quadra coberta principal, piso de madeira e placar eletrônico.",
      address: "Av. Paulista, 1000 — São Paulo/SP",
      capacity: 200,
      sports: ["Basquete", "Vôlei", "Futsal"],
      resources: ["Vestiários", "Arquibancada", "Placar eletrônico"],
      durations: [60, 90, 120],
    },
    hours: [
      ...WEEKDAYS.map((weekday) => ({ weekday, opens: 420, closes: 720 })),
      ...WEEKDAYS.map((weekday) => ({ weekday, opens: 780, closes: 1320 })),
      ...WEEKEND.map((weekday) => ({ weekday, opens: 480, closes: 1080 })),
    ],
  },
  {
    gym: {
      name: "Quadra Poliesportiva Norte",
      description: "Quadra descoberta com iluminação noturna.",
      address: "Rua das Palmeiras, 250 — São Paulo/SP",
      capacity: 80,
      sports: ["Futsal", "Handebol"],
      resources: ["Iluminação noturna", "Bebedouro"],
      durations: [30, 60, 90],
    },
    hours: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
      weekday,
      opens: 480,
      closes: 1380,
    })),
  },
  {
    gym: {
      name: "Arena de Vôlei de Praia Sul",
      description: "Duas redes oficiais em areia tratada.",
      address: "Av. Atlântica, 50 — Santos/SP",
      capacity: 30,
      sports: ["Vôlei de praia", "Futevôlei"],
      resources: ["Duchas", "Guarda-sol"],
      durations: [60, 120],
    },
    hours: [2, 3, 4, 5, 6, 0].map((weekday) => ({
      weekday,
      opens: 360,
      closes: 1140,
    })),
  },
];

async function ensureUser(
  db: Database,
  data: { name: string; email: string; phone: string },
  now: number,
): Promise<User> {
  const existing = await one(db, "SELECT * FROM users WHERE email=?", [
    data.email,
  ]);
  if (existing) return toUser(existing);
  const id = crypto.randomUUID();
  await db.batch([
    statement(
      db,
      "INSERT INTO users(id,subject,email,name,phone,password_hash,role,created_at,updated_at) VALUES(?,?,?,?,?,?,'USER',?,?)",
      [
        id,
        id,
        data.email,
        data.name,
        data.phone,
        await hash(DEMO_PASSWORD, 12),
        now,
        now,
      ],
    ),
    audit(db, id, "user", id, "SEED_DEMO", now),
  ]);
  return toUser((await one(db, "SELECT * FROM users WHERE id=?", [id]))!);
}

/** Example gyms, opening hours, a holiday, a maintenance block and bookings. */
export async function seedDemo(db: Database, now = Date.now()): Promise<void> {
  const adminRow = await one(db, "SELECT * FROM users WHERE email=?", [
    SEED_ADMIN.email,
  ]);
  if (!adminRow) return;
  const admin = toUser(adminRow);
  const [joao, maria] = await Promise.all(
    DEMO_USERS.map((u) => ensureUser(db, u, now)),
  );

  const gyms = [];
  const openDays: number[][] = [];
  for (const { gym, hours } of DEMO_GYMS) {
    openDays.push(hours.map((h) => h.weekday));
    const created = await saveGym(
      db,
      admin,
      {
        ...gym,
        timezone: TIMEZONE,
        active: true,
        minLeadMinutes: 60,
        maxLeadDays: 60,
        cancelLeadMinutes: 120,
      },
      now,
    );
    gyms.push(
      await saveHours(db, admin, created.id, created.version, hours, now),
    );
  }
  const [central, norte] = gyms;

  const today = localDate(now, TIMEZONE);
  const day = (offset: number) => addDays(today, offset);
  const openDay = (gymIndex: number, offset: number) => {
    let date = day(offset);
    while (!openDays[gymIndex].includes(weekday(date))) date = addDays(date, 1);
    return date;
  };
  await saveException(
    db,
    admin,
    norte.id,
    {
      version: norte.version,
      date: day(14),
      closed: true,
      windows: [],
      reason: "Feriado municipal (exemplo)",
    },
    now,
  );

  // Times fit every open day of each gym (Central closes earlier on weekends).
  const entries: [User, number, number, string, number, string][] = [
    [joao, 0, 1, "09:00", 90, "Treino de basquete"],
    [maria, 0, 2, "10:00", 60, "Aula de vôlei"],
    [joao, 1, 1, "20:00", 60, "Pelada de futsal"],
    [maria, 1, 3, "18:30", 90, "Campeonato interno de handebol"],
    [maria, 2, 4, "09:00", 120, "Torneio de vôlei de praia"],
  ];
  for (const [user, gymIndex, offset, start, duration, title] of entries)
    await createEntry(
      db,
      user,
      {
        gymId: gyms[gymIndex].id,
        date: openDay(gymIndex, offset),
        start,
        duration,
        title,
        notes: "",
        requestKey: crypto.randomUUID(),
      },
      "BOOKING",
      now,
    );
  await createEntry(
    db,
    admin,
    {
      gymId: central.id,
      date: day(5),
      start: "14:00",
      end: "17:00",
      title: "Manutenção do piso",
      notes: "Bloqueio de exemplo.",
      requestKey: crypto.randomUUID(),
    },
    "BLOCK",
    now,
  );
}
