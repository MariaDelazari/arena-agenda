import { makeClientRepository } from "@/modules/clients/infra/factories/makeClientRepository";
import { makeAuditEventRepository } from "@/modules/audit/infra/factories/makeAuditEventRepository";
import { makeFindGymByIdService, makeFindGymsService, makeFindOperatingWindowsService } from "@/modules/gyms/infra/factories/makeGymServices";
import { CancelReservationService } from "@/modules/reservations/application/services/CancelReservationService";
import { CreateReservationService } from "@/modules/reservations/application/services/CreateReservationService";
import { FindAvailabilityService } from "@/modules/reservations/application/services/FindAvailabilityService";
import { FindAvailableDaysService } from "@/modules/reservations/application/services/FindAvailableDaysService";
import { FindCalendarService } from "@/modules/reservations/application/services/FindCalendarService";
import { FindDayScheduleService } from "@/modules/reservations/application/services/FindDayScheduleService";
import { FindReservationByIdService } from "@/modules/reservations/application/services/FindReservationByIdService";
import { FindReservationHistoryService } from "@/modules/reservations/application/services/FindReservationHistoryService";
import { FindReservationsService } from "@/modules/reservations/application/services/FindReservationsService";
import { FindWeekScheduleService } from "@/modules/reservations/application/services/FindWeekScheduleService";
import { PrepareReservationService } from "@/modules/reservations/application/services/PrepareReservationService";
import { ResolveReservationClientService } from "@/modules/reservations/application/services/ResolveReservationClientService";
import { UpdateReservationService } from "@/modules/reservations/application/services/UpdateReservationService";
import { makeOccupiedSlotRepository, makeReservationRepository } from "./makeReservationRepository";

export function makeFindReservationByIdService() {
  return new FindReservationByIdService(makeReservationRepository());
}

function makePrepareReservationService() {
  return new PrepareReservationService({
    reservationRepository: makeReservationRepository(),
    findGymById: makeFindGymByIdService(),
    findOperatingWindows: makeFindOperatingWindowsService(),
  });
}

function writeDependencies() {
  return {
    reservationRepository: makeReservationRepository(),
    occupiedSlotRepository: makeOccupiedSlotRepository(),
    auditEventRepository: makeAuditEventRepository(),
  };
}

export function makeFindReservationsService() {
  return new FindReservationsService(makeReservationRepository());
}

export function makeCreateReservationService() {
  return new CreateReservationService({
    ...writeDependencies(),
    prepareReservation: makePrepareReservationService(),
    resolveClient: new ResolveReservationClientService(makeClientRepository()),
  });
}

export function makeUpdateReservationService() {
  return new UpdateReservationService({
    ...writeDependencies(),
    findReservationById: makeFindReservationByIdService(),
    prepareReservation: makePrepareReservationService(),
    resolveClient: new ResolveReservationClientService(makeClientRepository()),
  });
}

export function makeCancelReservationService() {
  return new CancelReservationService({ ...writeDependencies(), findReservationById: makeFindReservationByIdService() });
}

export function makeFindReservationHistoryService() {
  return new FindReservationHistoryService(makeFindReservationByIdService(), makeAuditEventRepository());
}

export function makeFindAvailabilityService() {
  return new FindAvailabilityService({
    reservationRepository: makeReservationRepository(),
    findGymById: makeFindGymByIdService(),
    findOperatingWindows: makeFindOperatingWindowsService(),
    findReservationById: makeFindReservationByIdService(),
  });
}

export function makeFindWeekScheduleService() {
  return new FindWeekScheduleService({
    reservationRepository: makeReservationRepository(),
    findGymById: makeFindGymByIdService(),
    findOperatingWindows: makeFindOperatingWindowsService(),
  });
}

export function makeFindDayScheduleService() {
  return new FindDayScheduleService({
    reservationRepository: makeReservationRepository(),
    findGyms: makeFindGymsService(),
    findOperatingWindows: makeFindOperatingWindowsService(),
  });
}

export function makeFindCalendarService() {
  return new FindCalendarService(makeReservationRepository());
}

export function makeFindAvailableDaysService() {
  return new FindAvailableDaysService({
    reservationRepository: makeReservationRepository(),
    findGymById: makeFindGymByIdService(),
    findOperatingWindows: makeFindOperatingWindowsService(),
  });
}
