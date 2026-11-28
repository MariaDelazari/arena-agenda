import type { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import type { ReservationStatus } from "@/modules/reservations/domain/enums/ReservationStatus";

export interface IFilterReservationsDto {
  kind: ReservationKind;
  userId?: string;
  gymId?: string;
  date?: string;
  status?: ReservationStatus;
  search?: string;
}
