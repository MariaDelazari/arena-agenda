import type { Request, Response } from "express";
import { makeFindDashboardService } from "@/modules/dashboard/infra/factories/makeDashboardService";

export class DashboardController {
  async find(_request: Request, response: Response): Promise<Response> {
    const { counts, recent } = await makeFindDashboardService().execute();
    return response.json({
      counts,
      recent: recent.map(({ action, entityType, createdAt, actor }) => ({ action, entityType, createdAt, actorName: actor?.name ?? "" })),
    });
  }
}
