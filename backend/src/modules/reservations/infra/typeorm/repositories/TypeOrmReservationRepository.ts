import { Between, type EntityManager, type FindOptionsWhere, ILike, LessThanOrEqual, MoreThan, type Repository } from "typeorm";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { IFilterReservationsDto } from "@/modules/reservations/application/dto/IFilterReservationsDto";
import type { ICreateReservationDto } from "@/modules/reservations/application/dto/IReservationDto";
import { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import { ReservationStatus } from "@/modules/reservations/domain/enums/ReservationStatus";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import { Reservation } from "../entities/Reservation";

const confirmed = ReservationStatus.CONFIRMED as const;

export class TypeOrmReservationRepository implements IReservationRepository {
  private getRepository(manager?: EntityManager): Repository<Reservation> {
    return (manager ?? postgresConnection.manager).getRepository(Reservation);
  }

  create(data: ICreateReservationDto, manager: EntityManager): Promise<Reservation> {
    const repository = this.getRepository(manager);
    return repository.save(repository.create(data));
  }

  async findAll({ kind, userId, gymId, date, status, search, page, limit }: IFilterReservationsDto): Promise<IPaginatedResult<Reservation>> {
    const now = new Date();
    const statusFilter: FindOptionsWhere<Reservation> =
      status === ReservationStatus.CANCELLED
        ? { status: ReservationStatus.CANCELLED }
        : status === ReservationStatus.CONFIRMED
          ? { status: confirmed, endsAt: MoreThan(now) }
          : status === ReservationStatus.COMPLETED
            ? { status: confirmed, endsAt: LessThanOrEqual(now) }
            : {};
    const base: FindOptionsWhere<Reservation> = {
      kind,
      ...statusFilter,
      ...(userId && { userId }),
      ...(gymId && { gymId }),
      ...(date && { date }),
    };
    const term = search ? ILike(`%${search}%`) : undefined;
    const where = term ? [{ ...base, title: term }, { ...base, gym: { name: term } }, { ...base, user: { name: term } }] : base;

    const [data, total] = await this.getRepository().findAndCount({
      where,
      relations: { gym: true, user: true },
      order: { date: "DESC", starts: "DESC" },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }

  findUpcomingBookings(limit: number): Promise<Reservation[]> {
    return this.getRepository().find({
      where: { kind: ReservationKind.BOOKING, status: confirmed, endsAt: MoreThan(new Date()) },
      relations: { gym: true, user: true },
      order: { startsAt: "ASC" },
      take: limit,
    });
  }

  findById(id: string, manager?: EntityManager): Promise<Reservation | null> {
    return this.getRepository(manager).findOne({ where: { id }, relations: { gym: true, user: true } });
  }

  findConfirmedByGymBetween(gymId: string, from: string, to: string): Promise<Reservation[]> {
    return this.getRepository().find({ where: { gymId, date: Between(from, to), status: confirmed }, order: { starts: "ASC" } });
  }

  findConfirmedByGymAndDate(gymId: string, date: string, manager?: EntityManager): Promise<Reservation[]> {
    return this.getRepository(manager).findBy({ gymId, date, status: confirmed });
  }

  findFutureBookingsByGym(gymId: string, manager: EntityManager): Promise<Reservation[]> {
    return this.getRepository(manager).findBy({
      gymId,
      kind: ReservationKind.BOOKING,
      status: confirmed,
      startsAt: MoreThan(new Date()),
    });
  }

  existsByGym(gymId: string): Promise<boolean> {
    return this.getRepository().existsBy({ gymId });
  }

  existsFutureBookingByUser(userId: string, manager: EntityManager): Promise<boolean> {
    return this.getRepository(manager).existsBy({
      userId,
      kind: ReservationKind.BOOKING,
      status: confirmed,
      startsAt: MoreThan(new Date()),
    });
  }

  countFuture(kind: ReservationKind): Promise<number> {
    return this.getRepository().countBy({ kind, status: confirmed, endsAt: MoreThan(new Date()) });
  }

  save(reservation: Reservation, manager: EntityManager): Promise<Reservation> {
    return this.getRepository(manager).save(reservation);
  }

  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T> {
    return postgresConnection.transaction(operation);
  }
}
