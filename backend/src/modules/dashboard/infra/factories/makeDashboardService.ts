import { makeAuditEventRepository } from "@/modules/audit/infra/factories/makeAuditEventRepository";
import { makeGymRepository } from "@/modules/gyms/infra/factories/makeGymRepositories";
import { makeReservationRepository } from "@/modules/reservations/infra/factories/makeReservationRepository";
import { makeUserRepository } from "@/modules/users/infra/factories/makeUserRepository";
import { FindDashboardService } from "@/modules/dashboard/application/services/FindDashboardService";

export function makeFindDashboardService() {
  return new FindDashboardService({
    gymRepository: makeGymRepository(),
    userRepository: makeUserRepository(),
    reservationRepository: makeReservationRepository(),
    auditEventRepository: makeAuditEventRepository(),
  });
}
