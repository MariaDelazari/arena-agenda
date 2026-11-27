import type { ReservationKind } from "../../domain/enums/ReservationKind";
import type { ReservationStatus } from "../../domain/enums/ReservationStatus";

export interface IFilterReservationsDto {
  kind: ReservationKind;
  userId?: string;
  gymId?: string;
  date?: string;
  status?: ReservationStatus;
  search?: string;
}
