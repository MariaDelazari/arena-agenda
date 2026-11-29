import type { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import type { ReservationStatus } from "@/modules/reservations/domain/enums/ReservationStatus";
import type { IPaginationDto } from "@/shared/dto/IPaginationDto";

export interface IFilterReservationsDto extends IPaginationDto {
  kind: ReservationKind;
  owner?: { userId: string; personId: string };
  gymId?: string;
  date?: string;
  status?: ReservationStatus;
  search?: string;
}
