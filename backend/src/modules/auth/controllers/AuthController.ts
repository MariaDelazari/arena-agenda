import type { Request, Response } from "express";
import { AuthService } from "../services/AuthService";
import { loginSchema, passwordSchema, registerSchema } from "../schemas";
import { clearAuthCookies, REFRESH_COOKIE, setAuthCookies } from "../tokens";

export class AuthController {
  private readonly service = new AuthService();

  register = async (request: Request, response: Response) => {
    const { user, tokens } = await this.service.register(registerSchema.parse(request.body));
    setAuthCookies(response, tokens);
    response.status(201).json(user);
  };

  login = async (request: Request, response: Response) => {
    const { user, tokens } = await this.service.login(loginSchema.parse(request.body));
    setAuthCookies(response, tokens);
    response.json(user);
  };

  refresh = async (request: Request, response: Response) => {
    try {
      const { user, tokens } = await this.service.refresh(request.cookies[REFRESH_COOKIE]);
      setAuthCookies(response, tokens);
      response.json(user);
    } catch (error) {
      clearAuthCookies(response);
      throw error;
    }
  };

  logout = async (request: Request, response: Response) => {
    await this.service.logout(request.cookies[REFRESH_COOKIE]);
    clearAuthCookies(response);
    response.status(204).end();
  };

  me = (request: Request, response: Response) => {
    response.json(request.user);
  };

  changePassword = async (request: Request, response: Response) => {
    await this.service.changePassword(request.user.id, passwordSchema.parse(request.body));
    clearAuthCookies(response);
    response.status(204).end();
  };
}
