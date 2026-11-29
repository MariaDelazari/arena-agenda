import type { Request, Response } from "express";
import { idParamsSchema } from "@/shared/infra/http/schemas/idParamsSchema";
import { permissionsGroups } from "@/modules/permission_groups/domain/enums/PermissionsView";
import {
  makeCreatePermissionGroupService,
  makeDeletePermissionGroupService,
  makeFindPermissionGroupByIdService,
  makeFindPermissionGroupsService,
  makeUpdatePermissionGroupService,
} from "@/modules/permission_groups/infra/factories/makePermissionGroupServices";
import { grupoPermissaoBodySchema, listarGruposQuerySchema } from "@/modules/permission_groups/infra/schemas/permissionGroupSchemas";
import { PermissionGroupViewModel } from "../viewModels/PermissionGroupViewModel";

export class PermissionGroupController {
  permissions(_request: Request, response: Response): Response {
    return response.json(permissionsGroups);
  }

  async findAll(request: Request, response: Response): Promise<Response> {
    const { groups } = await makeFindPermissionGroupsService().execute(listarGruposQuerySchema.parse(request.query));
    return response.json(groups.map(PermissionGroupViewModel.toHTTP));
  }

  async findById(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { group } = await makeFindPermissionGroupByIdService().execute({ id });
    return response.json(PermissionGroupViewModel.toHTTP(group));
  }

  async create(request: Request, response: Response): Promise<Response> {
    const data = grupoPermissaoBodySchema.parse(request.body);
    const { group } = await makeCreatePermissionGroupService().execute({ actorId: request.user.id, data });
    return response.status(201).json(PermissionGroupViewModel.toHTTP(group));
  }

  async update(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const data = grupoPermissaoBodySchema.parse(request.body);
    const { group } = await makeUpdatePermissionGroupService().execute({ actorId: request.user.id, id, data });
    return response.json(PermissionGroupViewModel.toHTTP(group));
  }

  async delete(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    await makeDeletePermissionGroupService().execute({ actorId: request.user.id, id });
    return response.status(204).end();
  }
}
