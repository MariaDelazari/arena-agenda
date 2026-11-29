import type { AuditEvent } from "@/modules/audit/domain/models/AuditEvent";
import { ReservationStatus } from "@/modules/reservations/domain/enums/ReservationStatus";
import type { Reservation } from "@/modules/reservations/domain/models/Reservation";

export class ReservationViewModel {
  static toHTTP(reservation: Reservation) {
    const completed = reservation.status === ReservationStatus.CONFIRMED && reservation.endsAt <= new Date();
    return {
      id: reservation.id,
      kind: reservation.kind,
      gymId: reservation.gymId,
      gymName: reservation.gym?.name ?? "",
      userId: reservation.userId,
      userName: reservation.client?.person?.name ?? reservation.user?.person?.name ?? "",
      createdByName: reservation.user?.person?.name ?? "",
      clientId: reservation.clientId,
      date: reservation.date,
      starts: reservation.starts,
      ends: reservation.ends,
      startsAt: reservation.startsAt,
      endsAt: reservation.endsAt,
      status: completed ? ReservationStatus.COMPLETED : reservation.status,
      title: reservation.title,
      notes: reservation.notes,
      outsideHours: reservation.outsideHours,
    };
  }

  static toHTTPList(reservations: Reservation[], meta: { page: number; limit: number; total: number }) {
    return { data: reservations.map(ReservationViewModel.toHTTP), meta };
  }

  static toHTTPHistory(events: AuditEvent[]) {
    return events.map(({ action, actor, createdAt }) => ({ action, actorName: actor?.person?.name ?? "", createdAt }));
  }
}
