import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import type { Request, Response } from "express";
import { idParamsSchema } from "@/shared/infra/http/schemas/idParamsSchema";
import {
  makeCreateGymService,
  makeDeleteGymService,
  makeFindGymByIdService,
  makeFindGymsService,
  makeUpdateGymService,
} from "@/modules/gyms/infra/factories/makeGymServices";
import { criarGinasioBodySchema, editarGinasioBodySchema, listarGinasiosQuerySchema } from "@/modules/gyms/infra/schemas/gymSchemas";
import { GymViewModel } from "../viewModels/GymViewModel";

export class GymController {
  async findAll(request: Request, response: Response): Promise<Response> {
    const { search, active } = listarGinasiosQuerySchema.parse(request.query);
    const { gyms } = await makeFindGymsService().execute({ includeInactive: hasPermission(request.user, Permissions.GINASIOS_EDITAR), search, active });
    return response.json(gyms.map(GymViewModel.toHTTP));
  }

  async findById(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { gym } = await makeFindGymByIdService().execute({ id });
    return response.json(GymViewModel.toHTTP(gym));
  }

  async create(request: Request, response: Response): Promise<Response> {
    const data = criarGinasioBodySchema.parse(request.body);
    const { gym } = await makeCreateGymService().execute({ adminId: request.user.id, data });
    return response.status(201).json(GymViewModel.toHTTP(gym));
  }

  async update(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const data = editarGinasioBodySchema.parse(request.body);
    const { gym } = await makeUpdateGymService().execute({ adminId: request.user.id, id, data });
    return response.json(GymViewModel.toHTTP(gym));
  }

  async delete(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    await makeDeleteGymService().execute({ adminId: request.user.id, id });
    return response.status(204).end();
  }
}
