import type { DataSource } from "typeorm";
import { makeCreateClientService } from "@/modules/clients/infra/factories/makeClientServices";
import { makeCreateEmployeeService } from "@/modules/employees/infra/factories/makeEmployeeServices";
import { makeCreateGymService, makeSaveDateExceptionService, makeUpdateWeeklyHoursService } from "@/modules/gyms/infra/factories/makeGymServices";
import { Gym } from "@/modules/gyms/infra/typeorm/entities/Gym";
import type { IPersonDto } from "@/modules/people/application/dto/IPersonDto";
import { PersonKind } from "@/modules/people/domain/enums/PersonKind";
import { Person } from "@/modules/people/infra/typeorm/entities/Person";
import { ALL_PERMISSIONS } from "@/modules/permission_groups/domain/enums/Permissions";
import { makeCreatePermissionGroupService } from "@/modules/permission_groups/infra/factories/makePermissionGroupServices";
import { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import { makeCreateReservationService } from "@/modules/reservations/infra/factories/makeReservationServices";
import { makeSaveSponsorService } from "@/modules/sponsors/infra/factories/makeSponsorServices";
import type { User } from "@/modules/users/infra/typeorm/entities/User";
import { addDays, today, weekday } from "@/shared/utils/time";
import * as demo from "./demo.data";

type Actor = Express.Request["user"];

const person = (data: Partial<IPersonDto> & { name: string }): IPersonDto => ({
  kind: PersonKind.FISICA,
  tradeName: "",
  document: null,
  email: "",
  phone: "",
  notes: "",
  ...data,
});

async function seedPeople(actor: Actor) {
  const groupIds = new Map<string, string>();
  for (const group of demo.groups) {
    const { group: created } = await makeCreatePermissionGroupService().execute({ actorId: actor.id, data: { ...group, active: true } });
    groupIds.set(group.name, created.id);
  }

  for (const employee of demo.employees) {
    await makeCreateEmployeeService().execute({
      actor,
      data: {
        person: person({ name: employee.name, email: employee.email, phone: employee.phone }),
        permissionGroupId: groupIds.get(employee.group)!,
        hiredOn: null,
        login: { email: employee.email, password: demo.DEMO_PASSWORD },
      },
    });
  }

  const clientIds = new Map<string, string>();
  for (const client of demo.clients) {
    const { client: created } = await makeCreateClientService().execute({
      actorId: client.pending ? undefined : actor.id,
      data: { person: person({ name: client.name, email: client.email, phone: client.phone }), team: client.team, login: client.login ? { email: client.email, password: demo.DEMO_PASSWORD } : null },
    });
    clientIds.set(client.name, created.id);
  }

  for (const sponsor of demo.sponsors) {
    await makeSaveSponsorService().execute({
      actor,
      data: { person: person({ kind: PersonKind.JURIDICA, name: sponsor.name, email: sponsor.email }), contribution: sponsor.contribution, active: true },
    });
  }

  return clientIds;
}

async function seedGyms(adminId: string) {
  const gyms = new Map<string, { id: string; openDays: number[] }>();
  for (const { hours, ...data } of demo.gyms) {
    const { gym } = await makeCreateGymService().execute({
      adminId,
      data: { ...data, active: true, minLeadMinutes: 1440, maxLeadDays: 60, cancelLeadMinutes: 120 },
    });
    await makeUpdateWeeklyHoursService().execute({ adminId, gymId: gym.id, hours });
    gyms.set(data.name, { id: gym.id, openDays: hours.map((item) => item.weekday) });
  }
  return gyms;
}

async function seedReservations(actor: Actor, gyms: Awaited<ReturnType<typeof seedGyms>>, clientIds: Map<string, string>) {
  const nextOpenDay = (gymName: string, inDays: number) => {
    let date = addDays(today(), inDays);
    while (!gyms.get(gymName)!.openDays.includes(weekday(date))) date = addDays(date, 1);
    return date;
  };

  for (const closure of demo.closures) {
    await makeSaveDateExceptionService().execute({
      adminId: actor.id,
      data: { gymId: gyms.get(closure.gym)!.id, date: addDays(today(), closure.inDays), closed: true, opens: null, closes: null, reason: closure.reason },
    });
  }

  for (const booking of demo.bookings) {
    await makeCreateReservationService().execute({
      actor,
      kind: ReservationKind.BOOKING,
      data: {
        gymId: gyms.get(booking.gym)!.id,
        date: nextOpenDay(booking.gym, booking.inDays),
        start: booking.start,
        duration: booking.duration,
        title: booking.title,
        notes: "",
        clientId: booking.client ? clientIds.get(booking.client) : null,
      },
    });
  }

  for (const block of demo.blocks) {
    await makeCreateReservationService().execute({
      actor,
      kind: ReservationKind.BLOCK,
      data: { gymId: gyms.get(block.gym)!.id, date: nextOpenDay(block.gym, block.inDays), start: block.start, end: block.end, title: block.title, notes: "" },
    });
  }
}

export async function demoSeeder(dataSource: DataSource, admin: User): Promise<void> {
  const hasData = (await dataSource.getRepository(Person).count()) > 1 || (await dataSource.getRepository(Gym).exists());
  if (hasData) return;

  const actor: Actor = { id: admin.id, personId: admin.personId, name: admin.person.name, email: admin.email, permissions: ALL_PERMISSIONS };
  const clientIds = await seedPeople(actor);
  const gyms = await seedGyms(admin.id);
  await seedReservations(actor, gyms, clientIds);
}
