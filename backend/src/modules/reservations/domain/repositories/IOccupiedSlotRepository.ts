import type { EntityManager } from "typeorm";
import type { Reservation } from "../models/Reservation";

export interface IOccupiedSlotRepository {
  occupy(reservation: Pick<Reservation, "id" | "gymId" | "date" | "starts" | "ends">, manager: EntityManager): Promise<void>;
  release(reservationId: string, manager: EntityManager): Promise<void>;
}
