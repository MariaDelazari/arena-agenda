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
  clientId?: string | null;
}

export interface IDaySummaryDto {
  date: string;
  bookings: number;
  blocks: number;
  bookedMinutes: number;
}

export type IReservationIntervalDto = Pick<Reservation, "starts" | "ends" | "startsAt" | "endsAt">;

export type ICreateReservationDto = Pick<Reservation, "gymId" | "userId" | "clientId" | "kind" | "date" | "title" | "notes" | "outsideHours"> &
  IReservationIntervalDto;
