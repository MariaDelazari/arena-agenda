import type { IOccupiedSlotRepository } from "@/modules/reservations/domain/repositories/IOccupiedSlotRepository";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import { TypeOrmOccupiedSlotRepository } from "../typeorm/repositories/TypeOrmOccupiedSlotRepository";
import { TypeOrmReservationRepository } from "../typeorm/repositories/TypeOrmReservationRepository";

export function makeReservationRepository(): IReservationRepository {
  return new TypeOrmReservationRepository();
}

export function makeOccupiedSlotRepository(): IOccupiedSlotRepository {
  return new TypeOrmOccupiedSlotRepository();
}
