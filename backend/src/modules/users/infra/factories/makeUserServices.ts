import { makeAuditEventRepository } from "@/modules/audit/infra/factories/makeAuditEventRepository";
import { makeSessionRepository } from "@/modules/auth/infra/factories/makeSessionRepository";
import { makePersonRepository } from "@/modules/people/infra/factories/makePersonRepository";
import { CreateLoginService } from "@/modules/users/application/services/CreateLoginService";
import { ChangePasswordService } from "@/modules/users/application/services/ChangePasswordService";
import { UpdateProfileService } from "@/modules/users/application/services/UpdateProfileService";
import { makeUserRepository } from "./makeUserRepository";

export function makeUpdateProfileService() {
  return new UpdateProfileService(makeUserRepository(), makePersonRepository(), makeAuditEventRepository());
}

export function makeChangePasswordService() {
  return new ChangePasswordService(makeUserRepository(), makeSessionRepository(), makeAuditEventRepository());
}

export function makeCreateLoginService() {
  return new CreateLoginService(makeUserRepository());
}
