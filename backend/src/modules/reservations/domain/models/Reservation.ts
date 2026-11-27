import type { Gym } from "../../../gyms/domain/models/Gym";
import type { User } from "../../../users/domain/models/User";
import type { ReservationKind } from "../enums/ReservationKind";
import type { ReservationStatus } from "../enums/ReservationStatus";

export class Reservation {
  id: string;
  gymId: string;
  gym?: Gym;
  userId: string;
  user?: User;
  kind: ReservationKind;
  /** Data local (YYYY-MM-DD). */
  date: string;
  /** Início e término em minutos desde 00:00; 1440 representa 24:00. */
  starts: number;
  ends: number;
  startsAt: Date;
  endsAt: Date;
  status: ReservationStatus.CONFIRMED | ReservationStatus.CANCELLED;
  title: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}
