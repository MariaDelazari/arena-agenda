import type { Request, Response } from "express";
import { makeFindDashboardService } from "@/modules/dashboard/infra/factories/makeDashboardService";

export class DashboardController {
  async find(_request: Request, response: Response): Promise<Response> {
    return response.json(await makeFindDashboardService().execute());
  }
}
