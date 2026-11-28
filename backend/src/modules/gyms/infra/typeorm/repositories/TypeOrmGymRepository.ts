import { type EntityManager, ILike, type Repository } from "typeorm";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { IGymDto } from "@/modules/gyms/application/dto/IGymDto";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";
import { Gym } from "../entities/Gym";

export class TypeOrmGymRepository implements IGymRepository {
  private getRepository(manager?: EntityManager): Repository<Gym> {
    return (manager ?? postgresConnection.manager).getRepository(Gym);
  }

  create(data: IGymDto, manager?: EntityManager): Promise<Gym> {
    const repository = this.getRepository(manager);
    return repository.save(repository.create(data));
  }

  findAll({ search, active }: { search: string; active?: boolean }): Promise<Gym[]> {
    const term = ILike(`%${search}%`);
    const status = active === undefined ? {} : { active };
    return this.getRepository().find({
      where: [
        { name: term, ...status },
        { address: term, ...status },
      ],
      order: { name: "ASC" },
      take: 500,
    });
  }

  findById(id: string, manager?: EntityManager): Promise<Gym | null> {
    return this.getRepository(manager).findOneBy({ id });
  }

  findByIdForUpdate(id: string, manager: EntityManager): Promise<Gym | null> {
    return this.getRepository(manager).findOne({ where: { id }, lock: { mode: "pessimistic_write" } });
  }

  save(gym: Gym, manager?: EntityManager): Promise<Gym> {
    return this.getRepository(manager).save(gym);
  }

  async delete(id: string, manager?: EntityManager): Promise<void> {
    await this.getRepository(manager).delete({ id });
  }

  countActive(): Promise<number> {
    return this.getRepository().countBy({ active: true });
  }

  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T> {
    return postgresConnection.transaction(operation);
  }
}
