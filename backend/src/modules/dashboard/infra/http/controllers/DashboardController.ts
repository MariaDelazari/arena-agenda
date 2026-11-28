import type { Request, Response } from "express";
import { makeFindDashboardService } from "@/modules/dashboard/infra/factories/makeDashboardService";
import { ReservationViewModel } from "@/modules/reservations/infra/http/viewModels/ReservationViewModel";

export class DashboardController {
  async find(_request: Request, response: Response): Promise<Response> {
    const { counts, upcoming, recent } = await makeFindDashboardService().execute();
    return response.json({
      counts,
      upcoming: upcoming.map(ReservationViewModel.toHTTP),
      recent: recent.map(({ action, entityType, createdAt, actor }) => ({ action, entityType, createdAt, actorName: actor?.name ?? "" })),
    });
  }
}
