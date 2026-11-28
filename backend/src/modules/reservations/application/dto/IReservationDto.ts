import type { Reservation } from "@/modules/reservations/domain/models/Reservation";

export interface IReservationRequestDto {
  gymId: string;
  date: string;
  start: string;
  duration?: number;
  end?: string;
  title: string;
  notes: string;
  outsideHours?: boolean;
}

export type IReservationIntervalDto = Pick<Reservation, "starts" | "ends" | "startsAt" | "endsAt">;

export type ICreateReservationDto = Pick<Reservation, "gymId" | "userId" | "kind" | "date" | "title" | "notes" | "outsideHours"> &
  IReservationIntervalDto;
