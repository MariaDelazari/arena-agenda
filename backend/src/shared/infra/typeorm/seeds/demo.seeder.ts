import type { DataSource } from "typeorm";
import { makeCreateGymService, makeSaveDateExceptionService, makeUpdateWeeklyHoursService } from "@/modules/gyms/infra/factories/makeGymServices";
import { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import { makeCreateReservationService } from "@/modules/reservations/infra/factories/makeReservationServices";
import { ALL_PERMISSIONS } from "@/modules/permission_groups/domain/enums/Permissions";
import { Gym } from "@/modules/gyms/infra/typeorm/entities/Gym";
import { User } from "@/modules/users/infra/typeorm/entities/User";
import { addDays, today, weekday } from "@/shared/utils/time";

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

export async function demoSeeder(dataSource: DataSource, admin: User): Promise<void> {
  if (await dataSource.getRepository(Gym).exists()) return;

  const actor = { id: admin.id, personId: admin.personId, name: admin.person.name, email: admin.email, permissions: ALL_PERMISSIONS };

  const gyms: { id: string; openDays: number[] }[] = [];
  for (const { gym, hours } of DEMO_GYMS) {
    const data = { ...gym, active: true, minLeadMinutes: 1440, maxLeadDays: 60, cancelLeadMinutes: 120 };
    const { gym: created } = await makeCreateGymService().execute({ adminId: admin.id, data });
    await makeUpdateWeeklyHoursService().execute({ adminId: admin.id, gymId: created.id, hours });
    gyms.push({ id: created.id, openDays: hours.map((hour) => hour.weekday) });
  }

  const openDay = (gymIndex: number, offset: number) => {
    let date = addDays(today(), offset);
    while (!gyms[gymIndex].openDays.includes(weekday(date))) date = addDays(date, 1);
    return date;
  };

  await makeSaveDateExceptionService().execute({
    adminId: admin.id,
    data: { gymId: gyms[1].id, date: addDays(today(), 14), closed: true, opens: null, closes: null, reason: "Feriado municipal (exemplo)" },
  });

  const bookings: [number, number, string, number, string][] = [
    [0, 2, "09:00", 90, "Treino de basquete"],
    [0, 3, "10:00", 60, "Aula de vôlei"],
    [1, 2, "20:00", 60, "Pelada de futsal"],
    [1, 4, "18:30", 90, "Campeonato interno de handebol"],
    [2, 5, "09:00", 120, "Torneio de vôlei de praia"],
  ];
  for (const [gymIndex, offset, start, duration, title] of bookings) {
    await makeCreateReservationService().execute({
      actor,
      kind: ReservationKind.BOOKING,
      data: { gymId: gyms[gymIndex].id, date: openDay(gymIndex, offset), start, duration, title, notes: "" },
    });
  }

  await makeCreateReservationService().execute({
    actor,
    kind: ReservationKind.BLOCK,
    data: { gymId: gyms[0].id, date: openDay(0, 6), start: "14:00", end: "17:00", title: "Manutenção do piso", notes: "Bloqueio de exemplo." },
  });
}
