import type { Request, Response } from "express";
import { makeCreateClientService } from "@/modules/clients/infra/factories/makeClientServices";
import { PersonKind } from "@/modules/people/domain/enums/PersonKind";
import type { User } from "@/modules/users/domain/models/User";
import { makeUserRepository } from "@/modules/users/infra/factories/makeUserRepository";
import { UserViewModel } from "@/modules/users/infra/http/viewModels/UserViewModel";
import {
  makeAuthenticateService,
  makeCreateSessionService,
  makeLogoutService,
  makeRefreshSessionService,
  makeRequestPasswordResetService,
  makeResetPasswordService,
} from "@/modules/auth/infra/factories/makeAuthServices";
import { esqueciSenhaBodySchema, loginBodySchema, redefinirSenhaBodySchema, registerBodySchema } from "@/modules/auth/infra/schemas/authSchemas";
import { clearAuthCookies, REFRESH_COOKIE, setAuthCookies } from "../cookies";

async function toSessionUser(user: User) {
  return UserViewModel.toHTTP(user, await makeUserRepository().findPermissions(user.personId));
}

export class AuthController {
  async register(request: Request, response: Response): Promise<Response> {
    const { name, email, password } = registerBodySchema.parse(request.body);
    const person = { kind: PersonKind.FISICA, name, tradeName: "", document: null, email: email.toLowerCase(), phone: "", notes: "" };
    const { user } = await makeCreateClientService().execute({ data: { person, team: "", login: { email, password } } });
    setAuthCookies(response, await makeCreateSessionService().execute({ userId: user!.id }));
    return response.status(201).json(await toSessionUser(user!));
  }

  async authenticate(request: Request, response: Response): Promise<Response> {
    const { email, password } = loginBodySchema.parse(request.body);
    const { user, tokens } = await makeAuthenticateService().execute({ email, password });
    setAuthCookies(response, tokens);
    return response.json(await toSessionUser(user));
  }

  async refresh(request: Request, response: Response): Promise<Response> {
    try {
      const { user, tokens } = await makeRefreshSessionService().execute({ refreshToken: request.cookies[REFRESH_COOKIE] });
      setAuthCookies(response, tokens);
      return response.json(await toSessionUser(user));
    } catch (error) {
      clearAuthCookies(response);
      throw error;
    }
  }

  async logout(request: Request, response: Response): Promise<Response> {
    await makeLogoutService().execute({ refreshToken: request.cookies[REFRESH_COOKIE] });
    clearAuthCookies(response);
    return response.status(204).end();
  }

  async forgotPassword(request: Request, response: Response): Promise<Response> {
    const { email } = esqueciSenhaBodySchema.parse(request.body);
    await makeRequestPasswordResetService().execute({ email });
    return response.status(204).end();
  }

  async resetPassword(request: Request, response: Response): Promise<Response> {
    const { token, password } = redefinirSenhaBodySchema.parse(request.body);
    await makeResetPasswordService().execute({ token, password });
    clearAuthCookies(response);
    return response.status(204).end();
  }

  async me(request: Request, response: Response): Promise<Response> {
    const user = await makeUserRepository().findById(request.user.id);
    return response.json(UserViewModel.toHTTP(user!, request.user.permissions));
  }
}
