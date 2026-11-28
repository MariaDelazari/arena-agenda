import type { IDashboardRepository } from "@/modules/dashboard/domain/repositories/IDashboardRepository";
import { TypeOrmDashboardRepository } from "../typeorm/repositories/TypeOrmDashboardRepository";

export function makeDashboardRepository(): IDashboardRepository {
  return new TypeOrmDashboardRepository();
}
