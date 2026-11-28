import type { Request, Response } from "express";
import { makeCreateUserService } from "@/modules/users/infra/factories/makeUserServices";
import { makeUserRepository } from "@/modules/users/infra/factories/makeUserRepository";
import { UserViewModel } from "@/modules/users/infra/http/viewModels/UserViewModel";
import {
  makeAuthenticateService,
  makeCreateSessionService,
  makeLogoutService,
  makeRefreshSessionService,
} from "@/modules/auth/infra/factories/makeAuthServices";
import { loginBodySchema, registerBodySchema } from "@/modules/auth/infra/schemas/authSchemas";
import { clearAuthCookies, REFRESH_COOKIE, setAuthCookies } from "../cookies";

export class AuthController {
  async register(request: Request, response: Response): Promise<Response> {
    const data = registerBodySchema.parse(request.body);
    const { user } = await makeCreateUserService().execute(data);
    setAuthCookies(response, await makeCreateSessionService().execute({ userId: user.id }));
    return response.status(201).json(UserViewModel.toHTTP(user));
  }

  async authenticate(request: Request, response: Response): Promise<Response> {
    const { email, password } = loginBodySchema.parse(request.body);
    const { user, tokens } = await makeAuthenticateService().execute({ email, password });
    setAuthCookies(response, tokens);
    return response.json(UserViewModel.toHTTP(user));
  }

  async refresh(request: Request, response: Response): Promise<Response> {
    try {
      const { user, tokens } = await makeRefreshSessionService().execute({ refreshToken: request.cookies[REFRESH_COOKIE] });
      setAuthCookies(response, tokens);
      return response.json(UserViewModel.toHTTP(user));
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

  async me(request: Request, response: Response): Promise<Response> {
    const user = await makeUserRepository().findById(request.user.id);
    return response.json(UserViewModel.toHTTP(user!));
  }
}
