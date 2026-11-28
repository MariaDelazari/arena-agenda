import type { Request, Response } from "express";
import { idParamsSchema } from "@/shared/infra/http/schemas/idParamsSchema";
import {
  makeDeleteDateExceptionService,
  makeFindGymScheduleService,
  makeSaveDateExceptionService,
  makeUpdateWeeklyHoursService,
} from "@/modules/gyms/infra/factories/makeGymServices";
import { excecaoBodySchema, excecaoParamsSchema, horariosBodySchema } from "@/modules/gyms/infra/schemas/gymSchemas";
import { GymViewModel } from "../viewModels/GymViewModel";

export class GymScheduleController {
  async findByGym(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    return response.json(GymViewModel.toHTTPSchedule(await makeFindGymScheduleService().execute({ id })));
  }

  async updateHours(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { hours } = horariosBodySchema.parse(request.body);
    await makeUpdateWeeklyHoursService().execute({ adminId: request.user.id, gymId: id, hours });
    return response.json(GymViewModel.toHTTPSchedule(await makeFindGymScheduleService().execute({ id })));
  }

  async saveException(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const data = excecaoBodySchema.parse(request.body);
    await makeSaveDateExceptionService().execute({ adminId: request.user.id, data: { ...data, gymId: id } });
    return response.json(GymViewModel.toHTTPSchedule(await makeFindGymScheduleService().execute({ id })));
  }

  async deleteException(request: Request, response: Response): Promise<Response> {
    const { id, exceptionId } = excecaoParamsSchema.parse(request.params);
    await makeDeleteDateExceptionService().execute({ adminId: request.user.id, gymId: id, exceptionId });
    return response.json(GymViewModel.toHTTPSchedule(await makeFindGymScheduleService().execute({ id })));
  }
}
