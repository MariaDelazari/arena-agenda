import { makeAuditEventRepository } from "../../../audit/infra/factories/makeAuditEventRepository";
import { makeSessionRepository } from "../../../auth/infra/factories/makeSessionRepository";
import { makeReservationRepository } from "../../../reservations/infra/factories/makeReservationRepository";
import { ChangePasswordService } from "../../application/services/ChangePasswordService";
import { CreateUserService } from "../../application/services/CreateUserService";
import { FindUserByIdService } from "../../application/services/FindUserByIdService";
import { FindUsersService } from "../../application/services/FindUsersService";
import { UpdateProfileService } from "../../application/services/UpdateProfileService";
import { UpdateUserAccessService } from "../../application/services/UpdateUserAccessService";
import { makeUserRepository } from "./makeUserRepository";

export function makeCreateUserService() {
  return new CreateUserService(makeUserRepository(), makeAuditEventRepository());
}

export function makeFindUsersService() {
  return new FindUsersService(makeUserRepository());
}

export function makeFindUserByIdService() {
  return new FindUserByIdService(makeUserRepository());
}

export function makeUpdateProfileService() {
  return new UpdateProfileService(makeUserRepository(), makeAuditEventRepository());
}

export function makeChangePasswordService() {
  return new ChangePasswordService(makeUserRepository(), makeSessionRepository(), makeAuditEventRepository());
}

export function makeUpdateUserAccessService() {
  return new UpdateUserAccessService({
    userRepository: makeUserRepository(),
    sessionRepository: makeSessionRepository(),
    reservationRepository: makeReservationRepository(),
    auditEventRepository: makeAuditEventRepository(),
  });
}
