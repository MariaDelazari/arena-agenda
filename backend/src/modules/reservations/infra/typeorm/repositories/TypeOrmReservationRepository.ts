import { Between, type EntityManager, type FindOptionsWhere, ILike, LessThanOrEqual, MoreThan, type Repository } from "typeorm";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { IFilterReservationsDto } from "@/modules/reservations/application/dto/IFilterReservationsDto";
import type { ICreateReservationDto, IDaySummaryDto } from "@/modules/reservations/application/dto/IReservationDto";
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

  async findAll({ kind, owner, gymId, date, status, search, page, limit }: IFilterReservationsDto): Promise<IPaginatedResult<Reservation>> {
    const now = new Date();
    const statusFilter: FindOptionsWhere<Reservation> =
      status === ReservationStatus.CANCELLED
        ? { status: ReservationStatus.CANCELLED }
        : status === ReservationStatus.CONFIRMED
          ? { status: confirmed, endsAt: MoreThan(now) }
          : status === ReservationStatus.COMPLETED
            ? { status: confirmed, endsAt: LessThanOrEqual(now) }
            : {};
    const base: FindOptionsWhere<Reservation> = { kind, ...statusFilter, ...(gymId && { gymId }), ...(date && { date }) };
    const owners: FindOptionsWhere<Reservation>[] = owner ? [{ userId: owner.userId }, { client: { personId: owner.personId } }] : [{}];
    const term = search ? ILike(`%${search}%`) : undefined;
    const matches: FindOptionsWhere<Reservation>[] = term
      ? [{ title: term }, { gym: { name: term } }, { user: { person: { name: term } } }, { client: { person: { name: term } } }]
      : [{}];
    const where = owners.flatMap((ownerFilter) => matches.map((match) => ({ ...base, ...ownerFilter, ...match })));

    const [data, total] = await this.getRepository().findAndCount({
      where,
      relations: { gym: true, user: true, client: true },
      order: { date: "DESC", starts: "DESC" },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }

  findById(id: string, manager?: EntityManager): Promise<Reservation | null> {
    return this.getRepository(manager).findOne({ where: { id }, relations: { gym: true, user: true, client: true } });
  }

  findConfirmedByGymBetween(gymId: string, from: string, to: string): Promise<Reservation[]> {
    return this.getRepository().find({ where: { gymId, date: Between(from, to), status: confirmed }, relations: { client: true }, order: { starts: "ASC" } });
  }

  findConfirmedByDate(date: string): Promise<Reservation[]> {
    return this.getRepository().find({ where: { date, status: confirmed }, relations: { client: true }, order: { starts: "ASC" } });
  }

  summarizeByDate(from: string, to: string, gymId?: string): Promise<IDaySummaryDto[]> {
    const query = this.getRepository()
      .createQueryBuilder("r")
      .select("to_char(r.date, 'YYYY-MM-DD')", "date")
      .addSelect("count(*) FILTER (WHERE r.kind = :booking)::int", "bookings")
      .addSelect("count(*) FILTER (WHERE r.kind = :block)::int", "blocks")
      .addSelect("coalesce(sum(r.ends - r.starts) FILTER (WHERE r.kind = :booking), 0)::int", "bookedMinutes")
      .where("r.status = :status AND r.date BETWEEN :from AND :to", { status: confirmed, from, to })
      .setParameters({ booking: ReservationKind.BOOKING, block: ReservationKind.BLOCK })
      .groupBy("r.date")
      .orderBy("r.date");
    if (gymId) query.andWhere("r.gym_id = :gymId", { gymId });
    return query.getRawMany();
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

  save(reservation: Reservation, manager: EntityManager): Promise<Reservation> {
    return this.getRepository(manager).save(reservation);
  }

  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T> {
    return postgresConnection.transaction(operation);
  }
}
