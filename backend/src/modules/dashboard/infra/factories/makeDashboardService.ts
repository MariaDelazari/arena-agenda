import { FindDashboardService } from "@/modules/dashboard/application/services/FindDashboardService";
import { makeDashboardRepository } from "./makeDashboardRepository";
import { makeFindOperatingWindowsService } from "@/modules/gyms/infra/factories/makeGymServices";

export function makeFindDashboardService() {
  return new FindDashboardService({
    dashboardRepository: makeDashboardRepository(),
    findOperatingWindows: makeFindOperatingWindowsService(),
  });
}
