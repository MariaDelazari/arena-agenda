import type { EntityManager } from "typeorm";
import type { Reservation } from "@/modules/reservations/domain/models/Reservation";
import type { IOccupiedSlotRepository } from "@/modules/reservations/domain/repositories/IOccupiedSlotRepository";
import { OccupiedSlot } from "../entities/OccupiedSlot";

export class TypeOrmOccupiedSlotRepository implements IOccupiedSlotRepository {
  async occupy(reservation: Pick<Reservation, "id" | "gymId" | "date" | "starts" | "ends">, manager: EntityManager): Promise<void> {
    const slots = [];
    for (let minute = reservation.starts; minute < reservation.ends; minute += 30) {
      slots.push({ gymId: reservation.gymId, date: reservation.date, minute, reservationId: reservation.id });
    }
    await manager.insert(OccupiedSlot, slots);
  }

  async release(reservationId: string, manager: EntityManager): Promise<void> {
    await manager.delete(OccupiedSlot, { reservationId });
  }
}
