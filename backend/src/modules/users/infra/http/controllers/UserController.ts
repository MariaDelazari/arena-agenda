import type { Request, Response } from "express";
import { idParamsSchema } from "@/shared/infra/http/schemas/idParamsSchema";
import { makeFindUserByIdService, makeFindUsersService, makeUpdateUserAccessService } from "@/modules/users/infra/factories/makeUserServices";
import { alterarAcessoBodySchema, listarUsuariosQuerySchema } from "@/modules/users/infra/schemas/userSchemas";
import { UserViewModel } from "../viewModels/UserViewModel";

export class UserController {
  async findAll(request: Request, response: Response): Promise<Response> {
    const { search } = listarUsuariosQuerySchema.parse(request.query);
    const { users } = await makeFindUsersService().execute({ search });
    return response.json(users.map(UserViewModel.toHTTP));
  }

  async findById(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { user } = await makeFindUserByIdService().execute({ id });
    return response.json(UserViewModel.toHTTP(user));
  }

  async updateAccess(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { role, active } = alterarAcessoBodySchema.parse(request.body);
    const { user } = await makeUpdateUserAccessService().execute({ adminId: request.user.id, userId: id, role, active });
    return response.json(UserViewModel.toHTTP(user));
  }
}
