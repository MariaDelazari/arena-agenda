import { type EntityManager, ILike, MoreThan } from "typeorm";
import { validateInterval, validateWindows, type Window } from "../../../shared/domain/scheduling";
import { weekday } from "../../../shared/domain/time";
import { ensure } from "../../../shared/errors/AppError";
import { AppDataSource } from "../../../shared/infra/database/dataSource";
import { audit } from "../../audit/audit";
import { Reservation } from "../../reservations/entities/Reservation";
import type { User } from "../../users/entities/User";
import { DateException } from "../entities/DateException";
import { Gym } from "../entities/Gym";
import { WeeklyHour } from "../entities/WeeklyHour";
import { gymSchema, type GymData } from "../schemas";

type Hours = Pick<WeeklyHour, "weekday" | "opens" | "closes">;
type ExceptionData = Pick<DateException, "date" | "closed" | "opens" | "closes" | "reason">;

export class GymService {
  private readonly gyms = AppDataSource.getRepository(Gym);

  list(user: User, search: string, active: "" | "true" | "false"): Promise<Gym[]> {
    // Usuários comuns veem somente ginásios ativos.
    const onlyActive = user.role !== "ADMIN" || active === "true";
    const status = onlyActive ? { active: true } : active === "false" ? { active: false } : {};
    const term = ILike(`%${search}%`);
    return this.gyms.find({
      where: [
        { name: term, ...status },
        { address: term, ...status },
      ],
      order: { name: "ASC" },
      take: 500,
    });
  }

  async get(id: string, manager: EntityManager = AppDataSource.manager): Promise<Gym> {
    const gym = await manager.findOneBy(Gym, { id });
    ensure(gym, "NOT_FOUND", "Ginásio não encontrado.", 404);
    return gym;
  }

  async create(admin: User, data: GymData): Promise<Gym> {
    return AppDataSource.transaction(async (manager) => {
      const gym = await manager.save(manager.create(Gym, data));
      await audit(manager, admin.id, "gym", gym.id, "CREATED");
      return gym;
    });
  }

  /** Atualização parcial: os dados recebidos são mesclados e validados novamente. */
  async update(admin: User, id: string, data: Partial<GymData>): Promise<Gym> {
    return AppDataSource.transaction(async (manager) => {
      const gym = await this.get(id, manager);
      const previousTimezone = gym.timezone;
      const current = Object.fromEntries(Object.keys(gymSchema.shape).map((key) => [key, gym[key as keyof Gym]]));
      const merged = gymSchema.parse({ ...current, ...data });
      const saved = await manager.save(Object.assign(gym, merged));
      await this.assertFutureReservationsFit(manager, saved, previousTimezone);
      await audit(manager, admin.id, "gym", id, "UPDATED");
      return saved;
    });
  }

  /** Só exclui ginásios sem nenhuma reserva ou bloqueio; os demais devem ser inativados. */
  async remove(admin: User, id: string): Promise<void> {
    await this.get(id);
    const hasHistory = await AppDataSource.getRepository(Reservation).existsBy({ gymId: id });
    ensure(!hasHistory, "HAS_HISTORY", "Este ginásio possui histórico. Use a inativação.", 409);
    await AppDataSource.transaction(async (manager) => {
      await manager.delete(Gym, id);
      await audit(manager, admin.id, "gym", id, "DELETED");
    });
  }

  async schedule(id: string) {
    const gym = await this.get(id);
    const hours = await AppDataSource.getRepository(WeeklyHour).find({
      where: { gymId: id },
      order: { weekday: "ASC", opens: "ASC" },
    });
    const exceptions = await AppDataSource.getRepository(DateException).find({
      where: { gymId: id },
      order: { date: "DESC" },
      take: 500,
    });
    return { gym, hours, exceptions };
  }

  async saveHours(admin: User, id: string, hours: Hours[]): Promise<void> {
    for (let day = 0; day < 7; day++) validateWindows(hours.filter((hour) => hour.weekday === day));
    await AppDataSource.transaction(async (manager) => {
      const gym = await this.get(id, manager);
      await manager.delete(WeeklyHour, { gymId: id });
      await manager.insert(WeeklyHour, hours.map((hour) => ({ ...hour, gymId: id })));
      await this.assertFutureReservationsFit(manager, gym);
      await audit(manager, admin.id, "gym", id, "HOURS_UPDATED");
    });
  }

  /** Cria ou substitui a exceção da data. */
  async saveException(admin: User, gymId: string, data: ExceptionData): Promise<void> {
    if (!data.closed) validateInterval(data.opens!, data.closes!);
    await AppDataSource.transaction(async (manager) => {
      const gym = await this.get(gymId, manager);
      await manager.upsert(DateException, { ...data, gymId }, ["gymId", "date"]);
      await this.assertFutureReservationsFit(manager, gym);
      await audit(manager, admin.id, "gym", gymId, "EXCEPTION_SAVED", { date: data.date });
    });
  }

  async deleteException(admin: User, gymId: string, exceptionId: string): Promise<void> {
    await AppDataSource.transaction(async (manager) => {
      const gym = await this.get(gymId, manager);
      const { affected } = await manager.delete(DateException, { id: exceptionId, gymId });
      ensure(affected, "NOT_FOUND", "Exceção não encontrada.", 404);
      await this.assertFutureReservationsFit(manager, gym);
      await audit(manager, admin.id, "gym", gymId, "EXCEPTION_DELETED");
    });
  }

  /** Períodos de funcionamento da data: a exceção, se houver, substitui a semana padrão. */
  async windowsFor(gymId: string, date: string, manager: EntityManager = AppDataSource.manager): Promise<Window[]> {
    const exception = await manager.findOneBy(DateException, { gymId, date });
    if (exception) return exception.closed ? [] : [{ opens: exception.opens!, closes: exception.closes! }];
    return manager.find(WeeklyHour, {
      select: { opens: true, closes: true },
      where: { gymId, weekday: weekday(date) },
      order: { opens: "ASC" },
    });
  }

  /**
   * Impede alterações que invalidariam reservas futuras confirmadas. Roda dentro
   * da transação da alteração; se falhar, nada é gravado.
   */
  private async assertFutureReservationsFit(manager: EntityManager, gym: Gym, previousTimezone = gym.timezone) {
    const future = await manager.findBy(Reservation, {
      gymId: gym.id,
      status: "CONFIRMED",
      startsAt: MoreThan(new Date()),
    });
    const message = "A alteração invalidaria reservas futuras. Cancele ou remarque essas reservas antes.";
    ensure(!future.length || gym.timezone === previousTimezone, "FUTURE_BOOKINGS", message, 409);

    const windowsByDate = new Map<string, Window[]>();
    for (const booking of future.filter((reservation) => reservation.kind === "BOOKING")) {
      if (!windowsByDate.has(booking.date)) {
        windowsByDate.set(booking.date, await this.windowsFor(gym.id, booking.date, manager));
      }
      const fits =
        gym.active &&
        gym.durations.includes(booking.ends - booking.starts) &&
        windowsByDate.get(booking.date)!.some((w) => booking.starts >= w.opens && booking.ends <= w.closes);
      ensure(fits, "FUTURE_BOOKINGS", message, 409);
    }
  }
}
