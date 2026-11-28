import type { Request, Response } from "express";
import { idParamsSchema } from "@/shared/infra/http/schemas/idParamsSchema";
import { makeCreateUserService, makeFindUserByIdService, makeFindUsersService, makeUpdateUserAccessService } from "@/modules/users/infra/factories/makeUserServices";
import { alterarAcessoBodySchema, criarUsuarioBodySchema, listarUsuariosQuerySchema } from "@/modules/users/infra/schemas/userSchemas";
import { UserViewModel } from "../viewModels/UserViewModel";

export class UserController {
  async create(request: Request, response: Response): Promise<Response> {
    const data = criarUsuarioBodySchema.parse(request.body);
    const { user } = await makeCreateUserService().execute({ ...data, createdBy: request.user.id });
    return response.status(201).json(UserViewModel.toHTTP(user));
  }

  async findAll(request: Request, response: Response): Promise<Response> {
    const { search, page, limit } = listarUsuariosQuerySchema.parse(request.query);
    const { data, total } = await makeFindUsersService().execute({ search, page, limit });
    return response.json(UserViewModel.toHTTPList(data, { page, limit, total }));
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
