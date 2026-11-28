import { makeUserRepository } from "@/modules/users/infra/factories/makeUserRepository";
import { AuthenticateService } from "@/modules/auth/application/services/AuthenticateService";
import { CreateSessionService } from "@/modules/auth/application/services/CreateSessionService";
import { LogoutService } from "@/modules/auth/application/services/LogoutService";
import { RefreshSessionService } from "@/modules/auth/application/services/RefreshSessionService";
import { makeSessionRepository } from "./makeSessionRepository";

export function makeCreateSessionService() {
  return new CreateSessionService(makeSessionRepository());
}

export function makeAuthenticateService() {
  return new AuthenticateService(makeUserRepository(), makeCreateSessionService());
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
