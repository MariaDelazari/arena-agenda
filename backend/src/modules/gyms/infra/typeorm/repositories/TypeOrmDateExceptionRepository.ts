import type { EntityManager } from "typeorm";
import { postgresConnection } from "../../../../../shared/infra/database/connection";
import type { IDateExceptionDto } from "../../../application/dto/IDateExceptionDto";
import type { IDateExceptionRepository } from "../../../domain/repositories/IDateExceptionRepository";
import { DateException } from "../entities/DateException";

export class TypeOrmDateExceptionRepository implements IDateExceptionRepository {
  findByGym(gymId: string): Promise<DateException[]> {
    return postgresConnection.manager.find(DateException, { where: { gymId }, order: { date: "DESC" }, take: 500 });
  }

  findByGymAndDate(gymId: string, date: string, manager?: EntityManager): Promise<DateException | null> {
    return (manager ?? postgresConnection.manager).findOneBy(DateException, { gymId, date });
  }

  async upsert(data: IDateExceptionDto, manager: EntityManager): Promise<void> {
    await manager.upsert(DateException, data, ["gymId", "date"]);
  }

  async delete(gymId: string, id: string, manager: EntityManager): Promise<boolean> {
    const { affected } = await manager.delete(DateException, { id, gymId });
    return Boolean(affected);
  }
}
