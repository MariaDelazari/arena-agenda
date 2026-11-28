import type { AuditEvent } from "@/modules/audit/domain/models/AuditEvent";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";
import { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import type { Reservation } from "@/modules/reservations/domain/models/Reservation";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";

interface IDependencies {
  gymRepository: IGymRepository;
  userRepository: IUserRepository;
  reservationRepository: IReservationRepository;
  auditEventRepository: IAuditEventRepository;
}

interface IResponse {
  counts: { gyms: number; users: number; bookings: number; blocks: number };
  upcoming: Reservation[];
  recent: AuditEvent[];
}

export class FindDashboardService {
  constructor(private readonly deps: IDependencies) {}

  async execute(): Promise<IResponse> {
    const { gymRepository, userRepository, reservationRepository, auditEventRepository } = this.deps;
    const [gyms, users, bookings, blocks, upcoming, recent] = await Promise.all([
      gymRepository.countActive(),
      userRepository.countActive(),
      reservationRepository.countFuture(ReservationKind.BOOKING),
      reservationRepository.countFuture(ReservationKind.BLOCK),
      reservationRepository.findUpcomingBookings(5),
      auditEventRepository.findRecent(8),
    ]);
    return { counts: { gyms, users, bookings, blocks }, upcoming, recent };
  }
}
