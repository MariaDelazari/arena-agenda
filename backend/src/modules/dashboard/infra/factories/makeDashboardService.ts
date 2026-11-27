import { makeAuditEventRepository } from "../../../audit/infra/factories/makeAuditEventRepository";
import { makeGymRepository } from "../../../gyms/infra/factories/makeGymRepositories";
import { makeReservationRepository } from "../../../reservations/infra/factories/makeReservationRepository";
import { makeUserRepository } from "../../../users/infra/factories/makeUserRepository";
import { FindDashboardService } from "../../application/services/FindDashboardService";

export function makeFindDashboardService() {
  return new FindDashboardService({
    gymRepository: makeGymRepository(),
    userRepository: makeUserRepository(),
    reservationRepository: makeReservationRepository(),
    auditEventRepository: makeAuditEventRepository(),
  });
}
