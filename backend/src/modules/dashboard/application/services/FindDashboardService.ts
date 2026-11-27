import type { AuditEvent } from "../../../audit/domain/models/AuditEvent";
import type { IAuditEventRepository } from "../../../audit/domain/repositories/IAuditEventRepository";
import type { IGymRepository } from "../../../gyms/domain/repositories/IGymRepository";
import { ReservationKind } from "../../../reservations/domain/enums/ReservationKind";
import type { IReservationRepository } from "../../../reservations/domain/repositories/IReservationRepository";
import type { IUserRepository } from "../../../users/domain/repositories/IUserRepository";

interface IDependencies {
  gymRepository: IGymRepository;
  userRepository: IUserRepository;
  reservationRepository: IReservationRepository;
  auditEventRepository: IAuditEventRepository;
}

interface IResponse {
  counts: { gyms: number; users: number; bookings: number; blocks: number };
  recent: AuditEvent[];
}

/** Indicadores do painel administrativo (Visão geral). */
export class FindDashboardService {
  constructor(private readonly deps: IDependencies) {}

  async execute(): Promise<IResponse> {
    const { gymRepository, userRepository, reservationRepository, auditEventRepository } = this.deps;
    const [gyms, users, bookings, blocks, recent] = await Promise.all([
      gymRepository.countActive(),
      userRepository.countActive(),
      reservationRepository.countFuture(ReservationKind.BOOKING),
      reservationRepository.countFuture(ReservationKind.BLOCK),
      auditEventRepository.findRecent(8),
    ]);
    return { counts: { gyms, users, bookings, blocks }, recent };
  }
}
