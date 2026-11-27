import { makeAuditEventRepository } from "../../../audit/infra/factories/makeAuditEventRepository";
import { makeReservationRepository } from "../../../reservations/infra/factories/makeReservationRepository";
import { CreateGymService } from "../../application/services/CreateGymService";
import { DeleteDateExceptionService } from "../../application/services/DeleteDateExceptionService";
import { DeleteGymService } from "../../application/services/DeleteGymService";
import { EnsureFutureBookingsFitService } from "../../application/services/EnsureFutureBookingsFitService";
import { FindGymByIdService } from "../../application/services/FindGymByIdService";
import { FindGymScheduleService } from "../../application/services/FindGymScheduleService";
import { FindGymsService } from "../../application/services/FindGymsService";
import { FindOperatingWindowsService } from "../../application/services/FindOperatingWindowsService";
import { SaveDateExceptionService } from "../../application/services/SaveDateExceptionService";
import { UpdateGymService } from "../../application/services/UpdateGymService";
import { UpdateWeeklyHoursService } from "../../application/services/UpdateWeeklyHoursService";
import { makeDateExceptionRepository, makeGymRepository, makeWeeklyHourRepository } from "./makeGymRepositories";

export function makeFindGymByIdService() {
  return new FindGymByIdService(makeGymRepository());
}

export function makeFindOperatingWindowsService() {
  return new FindOperatingWindowsService(makeWeeklyHourRepository(), makeDateExceptionRepository());
}

function makeEnsureFutureBookingsFitService() {
  return new EnsureFutureBookingsFitService(makeReservationRepository(), makeFindOperatingWindowsService());
}

/** Dependências comuns às alterações de funcionamento. */
function scheduleDependencies() {
  return {
    gymRepository: makeGymRepository(),
    auditEventRepository: makeAuditEventRepository(),
    findGymById: makeFindGymByIdService(),
    ensureFutureBookingsFit: makeEnsureFutureBookingsFitService(),
  };
}

export function makeFindGymsService() {
  return new FindGymsService(makeGymRepository());
}

export function makeCreateGymService() {
  return new CreateGymService(makeGymRepository(), makeAuditEventRepository());
}

export function makeUpdateGymService() {
  return new UpdateGymService(scheduleDependencies());
}

export function makeDeleteGymService() {
  return new DeleteGymService({
    gymRepository: makeGymRepository(),
    reservationRepository: makeReservationRepository(),
    auditEventRepository: makeAuditEventRepository(),
    findGymById: makeFindGymByIdService(),
  });
}

export function makeFindGymScheduleService() {
  return new FindGymScheduleService(makeFindGymByIdService(), makeWeeklyHourRepository(), makeDateExceptionRepository());
}

export function makeUpdateWeeklyHoursService() {
  return new UpdateWeeklyHoursService({ ...scheduleDependencies(), weeklyHourRepository: makeWeeklyHourRepository() });
}

export function makeSaveDateExceptionService() {
  return new SaveDateExceptionService({ ...scheduleDependencies(), dateExceptionRepository: makeDateExceptionRepository() });
}

export function makeDeleteDateExceptionService() {
  return new DeleteDateExceptionService({ ...scheduleDependencies(), dateExceptionRepository: makeDateExceptionRepository() });
}
