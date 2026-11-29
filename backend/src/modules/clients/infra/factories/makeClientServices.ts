import { makeAuditEventRepository } from "@/modules/audit/infra/factories/makeAuditEventRepository";
import { makeSessionRepository } from "@/modules/auth/infra/factories/makeSessionRepository";
import { CreateClientService } from "@/modules/clients/application/services/CreateClientService";
import { FindClientByIdService } from "@/modules/clients/application/services/FindClientByIdService";
import { FindClientsService } from "@/modules/clients/application/services/FindClientsService";
import { ReviewClientService } from "@/modules/clients/application/services/ReviewClientService";
import { UpdateClientService } from "@/modules/clients/application/services/UpdateClientService";
import { makeEmployeeRepository } from "@/modules/employees/infra/factories/makeEmployeeRepository";
import { makeSavePersonService } from "@/modules/people/infra/factories/makePersonServices";
import { makeReservationRepository } from "@/modules/reservations/infra/factories/makeReservationRepository";
import { makeUserRepository } from "@/modules/users/infra/factories/makeUserRepository";
import { makeCreateLoginService } from "@/modules/users/infra/factories/makeUserServices";
import { makeClientRepository } from "./makeClientRepository";

export function makeFindClientsService() {
  return new FindClientsService(makeClientRepository());
}

export function makeFindClientByIdService() {
  return new FindClientByIdService(makeClientRepository());
}

export function makeCreateClientService() {
  return new CreateClientService({
    clientRepository: makeClientRepository(),
    userRepository: makeUserRepository(),
    savePerson: makeSavePersonService(),
    createLogin: makeCreateLoginService(),
    auditEventRepository: makeAuditEventRepository(),
  });
}

export function makeUpdateClientService() {
  return new UpdateClientService({
    clientRepository: makeClientRepository(),
    employeeRepository: makeEmployeeRepository(),
    userRepository: makeUserRepository(),
    sessionRepository: makeSessionRepository(),
    reservationRepository: makeReservationRepository(),
    savePerson: makeSavePersonService(),
    auditEventRepository: makeAuditEventRepository(),
  });
}

export function makeReviewClientService() {
  return new ReviewClientService(makeClientRepository(), makeUserRepository(), makeAuditEventRepository());
}
