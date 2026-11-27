import type { EntityManager } from "typeorm";
import type { IFilterReservationsDto } from "../../application/dto/IFilterReservationsDto";
import type { ICreateReservationDto } from "../../application/dto/IReservationDto";
import type { ReservationKind } from "../enums/ReservationKind";
import type { Reservation } from "../models/Reservation";

export interface IReservationRepository {
  create(data: ICreateReservationDto, manager: EntityManager): Promise<Reservation>;
  findAll(filter: IFilterReservationsDto): Promise<Reservation[]>;
  /** Carrega também o ginásio e o usuário. */
  findById(id: string, manager?: EntityManager): Promise<Reservation | null>;
  /** Reservas e bloqueios confirmados de um ginásio em uma data. */
  findConfirmedByGymAndDate(gymId: string, date: string, manager?: EntityManager): Promise<Reservation[]>;
  findFutureBookingsByGym(gymId: string, manager: EntityManager): Promise<Reservation[]>;
  existsByGym(gymId: string): Promise<boolean>;
  existsFutureBookingByUser(userId: string, manager: EntityManager): Promise<boolean>;
  countFuture(kind: ReservationKind): Promise<number>;
  save(reservation: Reservation, manager: EntityManager): Promise<Reservation>;
  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T>;
}
