import { makeUserRepository } from "../../../users/infra/factories/makeUserRepository";
import { AuthenticateService } from "../../application/services/AuthenticateService";
import { CreateSessionService } from "../../application/services/CreateSessionService";
import { LogoutService } from "../../application/services/LogoutService";
import { RefreshSessionService } from "../../application/services/RefreshSessionService";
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
