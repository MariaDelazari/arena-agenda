import { makeAuditEventRepository } from "@/modules/audit/infra/factories/makeAuditEventRepository";
import { makeSessionRepository } from "@/modules/auth/infra/factories/makeSessionRepository";
import { makeReservationRepository } from "@/modules/reservations/infra/factories/makeReservationRepository";
import { ChangePasswordService } from "@/modules/users/application/services/ChangePasswordService";
import { CreateUserService } from "@/modules/users/application/services/CreateUserService";
import { FindUserByIdService } from "@/modules/users/application/services/FindUserByIdService";
import { FindUsersService } from "@/modules/users/application/services/FindUsersService";
import { UpdateProfileService } from "@/modules/users/application/services/UpdateProfileService";
import { UpdateUserAccessService } from "@/modules/users/application/services/UpdateUserAccessService";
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
