import bcrypt from "bcrypt";
import type { DataSource } from "typeorm";
import { makeCreateGymService, makeSaveDateExceptionService, makeUpdateWeeklyHoursService } from "../../../../modules/gyms/infra/factories/makeGymServices";
import { ReservationKind } from "../../../../modules/reservations/domain/enums/ReservationKind";
import { makeCreateReservationService } from "../../../../modules/reservations/infra/factories/makeReservationServices";
import { Role } from "../../../../modules/users/domain/enums/Role";
import { User } from "../../../../modules/users/infra/typeorm/entities/User";
import { addDays, today, weekday } from "../../../utils/time";

export const DEMO_PASSWORD = "Arena@123";

const DEMO_USERS = [
  { name: "João Silva", email: "joao@example.com", phone: "(44) 98888-0001" },
  { name: "Maria Souza", email: "maria@example.com", phone: "(44) 98888-0002" },
];

const WEEKDAYS = [1, 2, 3, 4, 5];

const DEMO_GYMS = [
  {
    gym: {
      name: "Ginásio Municipal de Esportes",
      description: "Quadra coberta principal, piso de madeira e placar eletrônico.",
      address: "Av. Brasil, 1000 — Perobal/PR",
      capacity: 200,
      sports: ["Basquete", "Vôlei", "Futsal"],
      resources: ["Vestiários", "Arquibancada", "Placar eletrônico"],
      durations: [60, 90, 120],
    },
    hours: [
      ...WEEKDAYS.map((day) => ({ weekday: day, opens: 420, closes: 720 })),
      ...WEEKDAYS.map((day) => ({ weekday: day, opens: 780, closes: 1320 })),
      ...[0, 6].map((day) => ({ weekday: day, opens: 480, closes: 1080 })),
    ],
  },
  {
    gym: {
      name: "Quadra Poliesportiva do Bairro",
      description: "Quadra descoberta com iluminação noturna.",
      address: "Rua das Palmeiras, 250 — Perobal/PR",
      capacity: 80,
      sports: ["Futsal", "Handebol"],
      resources: ["Iluminação noturna", "Bebedouro"],
      durations: [30, 60, 90],
    },
    hours: [0, 1, 2, 3, 4, 5, 6].map((day) => ({ weekday: day, opens: 480, closes: 1380 })),
  },
  {
    gym: {
      name: "Arena de Areia",
      description: "Duas redes oficiais em areia tratada.",
      address: "Av. das Flores, 50 — Perobal/PR",
      capacity: 30,
      sports: ["Vôlei de praia", "Futevôlei"],
      resources: ["Duchas"],
      durations: [60, 120],
    },
    hours: [2, 3, 4, 5, 6, 0].map((day) => ({ weekday: day, opens: 360, closes: 1140 })),
  },
];

/**
 * Ginásios, funcionamento, um feriado, um bloqueio e reservas de exemplo.
 * Roda uma única vez: a existência dos usuários de exemplo indica que já foi aplicado.
 */
export async function demoSeeder(dataSource: DataSource, admin: User): Promise<void> {
  const users = dataSource.getRepository(User);
  if (await users.existsBy({ email: DEMO_USERS[0].email })) return;

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const [joao, maria] = await users.save(DEMO_USERS.map((user) => users.create({ ...user, passwordHash, role: Role.USER })));

  const gyms: { id: string; openDays: number[] }[] = [];
  for (const { gym, hours } of DEMO_GYMS) {
    const data = { ...gym, active: true, minLeadMinutes: 1440, maxLeadDays: 60, cancelLeadMinutes: 120 };
    const { gym: created } = await makeCreateGymService().execute({ adminId: admin.id, data });
    await makeUpdateWeeklyHoursService().execute({ adminId: admin.id, gymId: created.id, hours });
    gyms.push({ id: created.id, openDays: hours.map((hour) => hour.weekday) });
  }

  /** Primeiro dia de funcionamento do ginásio a partir de hoje + offset. */
  const openDay = (gymIndex: number, offset: number) => {
    let date = addDays(today(), offset);
    while (!gyms[gymIndex].openDays.includes(weekday(date))) date = addDays(date, 1);
    return date;
  };

  await makeSaveDateExceptionService().execute({
    adminId: admin.id,
    data: { gymId: gyms[1].id, date: addDays(today(), 14), closed: true, opens: null, closes: null, reason: "Feriado municipal (exemplo)" },
  });

  // A antecedência mínima é de um dia; por isso as reservas começam em dois dias.
  const bookings: [User, number, number, string, number, string][] = [
    [joao, 0, 2, "09:00", 90, "Treino de basquete"],
    [maria, 0, 3, "10:00", 60, "Aula de vôlei"],
    [joao, 1, 2, "20:00", 60, "Pelada de futsal"],
    [maria, 1, 4, "18:30", 90, "Campeonato interno de handebol"],
    [maria, 2, 5, "09:00", 120, "Torneio de vôlei de praia"],
  ];
  for (const [user, gymIndex, offset, start, duration, title] of bookings) {
    await makeCreateReservationService().execute({
      userId: user.id,
      kind: ReservationKind.BOOKING,
      data: { gymId: gyms[gymIndex].id, date: openDay(gymIndex, offset), start, duration, title, notes: "" },
    });
  }

  await makeCreateReservationService().execute({
    userId: admin.id,
    kind: ReservationKind.BLOCK,
    data: { gymId: gyms[0].id, date: openDay(0, 6), start: "14:00", end: "17:00", title: "Manutenção do piso", notes: "Bloqueio de exemplo." },
  });
}
