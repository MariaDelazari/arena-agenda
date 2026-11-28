import type { EntityManager } from "typeorm";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { IFilterReservationsDto } from "@/modules/reservations/application/dto/IFilterReservationsDto";
import type { ICreateReservationDto } from "@/modules/reservations/application/dto/IReservationDto";
import type { ReservationKind } from "../enums/ReservationKind";
import type { Reservation } from "../models/Reservation";

export interface IReservationRepository {
  create(data: ICreateReservationDto, manager: EntityManager): Promise<Reservation>;
  findAll(filter: IFilterReservationsDto): Promise<IPaginatedResult<Reservation>>;
  findUpcomingBookings(limit: number): Promise<Reservation[]>;
  findById(id: string, manager?: EntityManager): Promise<Reservation | null>;
  findConfirmedByGymBetween(gymId: string, from: string, to: string): Promise<Reservation[]>;
  findConfirmedByGymAndDate(gymId: string, date: string, manager?: EntityManager): Promise<Reservation[]>;
  findFutureBookingsByGym(gymId: string, manager: EntityManager): Promise<Reservation[]>;
  existsByGym(gymId: string): Promise<boolean>;
  existsFutureBookingByUser(userId: string, manager: EntityManager): Promise<boolean>;
  countFuture(kind: ReservationKind): Promise<number>;
  save(reservation: Reservation, manager: EntityManager): Promise<Reservation>;
  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T>;
}
