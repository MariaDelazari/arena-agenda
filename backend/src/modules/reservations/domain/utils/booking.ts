import { AppError } from "@/shared/errors/AppError";
import { isValidDate, toInstant } from "@/shared/utils/time";
import type { Gym } from "@/modules/gyms/domain/models/Gym";
import { overlaps, validateInterval, type Window } from "@/modules/gyms/domain/utils/schedule";
import { ReservationKind } from "../enums/ReservationKind";
import type { Reservation } from "../models/Reservation";

export type OccupiedInterval = { id: string; starts: number; ends: number; kind: ReservationKind };
export type BookingPolicy = Pick<Gym, "active" | "durations" | "minLeadMinutes" | "maxLeadDays">;

export function validateBooking(
  input: { date: string; starts: number; duration: number },
  policy: BookingPolicy,
  windows: Window[],
  occupied: OccupiedInterval[],
  now: Date,
) {
  if (!isValidDate(input.date)) throw new AppError("Escolha uma data válida.", 400, "INVALID_DATE");

  const ends = input.starts + input.duration;
  validateInterval(input.starts, ends);

  if (!policy.active) throw new AppError("Este ginásio está inativo.", 409, "GYM_INACTIVE");
  if (!policy.durations.includes(input.duration)) {
    throw new AppError("Esta duração não é permitida pelo ginásio.", 400, "INVALID_DURATION");
  }
  if (!windows.some((window) => input.starts >= window.opens && ends <= window.closes)) {
    throw new AppError("O intervalo está fora do horário de funcionamento.", 409, "OUTSIDE_HOURS");
  }

  const startsAt = toInstant(input.date, input.starts);
  const endsAt = toInstant(input.date, ends);
  if (startsAt.getTime() < now.getTime() + policy.minLeadMinutes * 60_000) {
    throw new AppError("O horário não atende à antecedência mínima.", 409, "MIN_LEAD");
  }
  if (startsAt.getTime() > now.getTime() + policy.maxLeadDays * 86_400_000) {
    throw new AppError("A data excede a antecedência máxima.", 409, "MAX_LEAD");
  }

  const conflict = occupied.find((item) => overlaps({ starts: input.starts, ends }, item));
  if (conflict?.kind === ReservationKind.BLOCK) {
    throw new AppError("O horário está bloqueado pela administração.", 409, "BLOCKED");
  }
  if (conflict) throw new AppError("Este horário já foi reservado. Escolha outro.", 409, "SLOT_CONFLICT");

  return { ends, startsAt, endsAt };
}

export function assertCanChangeReservation(reservation: Reservation, isAdmin: boolean, now = Date.now()): void {
  const startsAt = reservation.startsAt.getTime();

  if (startsAt <= now) {
    throw new AppError("Agendamentos iniciados não podem ser cancelados nem remarcados.", 409);
  }
  if (!isAdmin && startsAt < now + reservation.gym!.cancelLeadMinutes * 60_000) {
    throw new AppError("O prazo para cancelar ou remarcar este agendamento já passou.", 409);
  }
}
