import type { Reservation } from "../../domain/models/Reservation";

/** Dados recebidos para reservar (duration) ou bloquear (end). */
export interface IReservationRequestDto {
  gymId: string;
  date: string;
  start: string;
  duration?: number;
  end?: string;
  title: string;
  notes: string;
}

/** Intervalo validado e calculado para gravação. */
export type IReservationIntervalDto = Pick<Reservation, "starts" | "ends" | "startsAt" | "endsAt">;

export type ICreateReservationDto = Pick<Reservation, "gymId" | "userId" | "kind" | "date" | "title" | "notes"> &
  IReservationIntervalDto;
