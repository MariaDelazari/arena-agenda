import type { Request, Response } from "express";
import { clearAuthCookies } from "@/modules/auth/infra/http/cookies";
import { makeChangePasswordService, makeUpdateProfileService } from "@/modules/users/infra/factories/makeUserServices";
import { alterarSenhaBodySchema, atualizarPerfilBodySchema } from "@/modules/users/infra/schemas/userSchemas";
import { UserViewModel } from "../viewModels/UserViewModel";

export class ProfileController {
  async update(request: Request, response: Response): Promise<Response> {
    const { name, phone } = atualizarPerfilBodySchema.parse(request.body);
    const { user } = await makeUpdateProfileService().execute({ userId: request.user.id, name, phone });
    return response.json(UserViewModel.toHTTP(user, request.user.permissions));
  }

  async changePassword(request: Request, response: Response): Promise<Response> {
    const { currentPassword, password } = alterarSenhaBodySchema.parse(request.body);
    await makeChangePasswordService().execute({ userId: request.user.id, currentPassword, newPassword: password });
    clearAuthCookies(response);
    return response.status(204).end();
  }
}
