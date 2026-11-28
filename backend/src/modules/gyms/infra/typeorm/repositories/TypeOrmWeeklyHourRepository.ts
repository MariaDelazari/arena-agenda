import type { EntityManager } from "typeorm";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { IWeeklyHourDto } from "@/modules/gyms/application/dto/IWeeklyHourDto";
import type { IWeeklyHourRepository } from "@/modules/gyms/domain/repositories/IWeeklyHourRepository";
import { WeeklyHour } from "../entities/WeeklyHour";

export class TypeOrmWeeklyHourRepository implements IWeeklyHourRepository {
  findByGym(gymId: string, manager?: EntityManager): Promise<WeeklyHour[]> {
    return (manager ?? postgresConnection.manager).find(WeeklyHour, { where: { gymId }, order: { weekday: "ASC", opens: "ASC" } });
  }

  findByGymAndWeekday(gymId: string, weekday: number, manager?: EntityManager): Promise<WeeklyHour[]> {
    return (manager ?? postgresConnection.manager).find(WeeklyHour, { where: { gymId, weekday }, order: { opens: "ASC" } });
  }

  async replace(gymId: string, hours: IWeeklyHourDto[], manager: EntityManager): Promise<void> {
    await manager.delete(WeeklyHour, { gymId });
    if (hours.length) await manager.insert(WeeklyHour, hours.map((hour) => ({ ...hour, gymId })));
  }
}
