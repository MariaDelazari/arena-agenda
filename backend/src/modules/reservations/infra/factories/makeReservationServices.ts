import { makeAuditEventRepository } from "../../../audit/infra/factories/makeAuditEventRepository";
import { makeFindGymByIdService, makeFindOperatingWindowsService } from "../../../gyms/infra/factories/makeGymServices";
import { CancelReservationService } from "../../application/services/CancelReservationService";
import { CreateReservationService } from "../../application/services/CreateReservationService";
import { FindAvailabilityService } from "../../application/services/FindAvailabilityService";
import { FindReservationByIdService } from "../../application/services/FindReservationByIdService";
import { FindReservationHistoryService } from "../../application/services/FindReservationHistoryService";
import { FindReservationsService } from "../../application/services/FindReservationsService";
import { PrepareReservationService } from "../../application/services/PrepareReservationService";
import { UpdateReservationService } from "../../application/services/UpdateReservationService";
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

/** Dependências comuns às operações que alteram reservas. */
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
  return new CreateReservationService({ ...writeDependencies(), prepareReservation: makePrepareReservationService() });
}

export function makeUpdateReservationService() {
  return new UpdateReservationService({
    ...writeDependencies(),
    findReservationById: makeFindReservationByIdService(),
    prepareReservation: makePrepareReservationService(),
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
