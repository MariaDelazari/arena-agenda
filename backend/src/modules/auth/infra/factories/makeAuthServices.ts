import { makeClientRepository } from "@/modules/clients/infra/factories/makeClientRepository";
import { makeUserRepository } from "@/modules/users/infra/factories/makeUserRepository";
import { AuthenticateService } from "@/modules/auth/application/services/AuthenticateService";
import { CreateSessionService } from "@/modules/auth/application/services/CreateSessionService";
import { LogoutService } from "@/modules/auth/application/services/LogoutService";
import { RefreshSessionService } from "@/modules/auth/application/services/RefreshSessionService";
import { RequestPasswordResetService } from "@/modules/auth/application/services/RequestPasswordResetService";
import { ResetPasswordService } from "@/modules/auth/application/services/ResetPasswordService";
import { makeAuditEventRepository } from "@/modules/audit/infra/factories/makeAuditEventRepository";
import { makePasswordResetRepository } from "./makePasswordResetRepository";
import { makeSessionRepository } from "./makeSessionRepository";

export function makeCreateSessionService() {
  return new CreateSessionService(makeSessionRepository());
}

export function makeAuthenticateService() {
  return new AuthenticateService(makeUserRepository(), makeCreateSessionService(), makeClientRepository());
}

export function makeRefreshSessionService() {
  return new RefreshSessionService({
    userRepository: makeUserRepository(),
    sessionRepository: makeSessionRepository(),
    createSessionService: makeCreateSessionService(),
  });
}

export function makeLogoutService() {
  return new LogoutService(makeSessionRepository());
}

export function makeRequestPasswordResetService() {
  return new RequestPasswordResetService(makeUserRepository(), makePasswordResetRepository());
}

export function makeResetPasswordService() {
  return new ResetPasswordService({
    userRepository: makeUserRepository(),
    passwordResetRepository: makePasswordResetRepository(),
    sessionRepository: makeSessionRepository(),
    auditEventRepository: makeAuditEventRepository(),
  });
}
