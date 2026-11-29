import type { Gym } from "@/modules/gyms/domain/models/Gym";
import type { Client } from "@/modules/clients/domain/models/Client";
import type { User } from "@/modules/users/domain/models/User";
import type { ReservationKind } from "../enums/ReservationKind";
import type { ReservationStatus } from "../enums/ReservationStatus";

export class Reservation {
  id: string;
  gymId: string;
  gym?: Gym;
  userId: string;
  user?: User;
  clientId: string | null;
  client?: Client;
  kind: ReservationKind;
  date: string;
  starts: number;
  ends: number;
  startsAt: Date;
  endsAt: Date;
  status: ReservationStatus.CONFIRMED | ReservationStatus.CANCELLED;
  title: string;
  notes: string;
  outsideHours: boolean;
  createdAt: Date;
  updatedAt: Date;
}
