import { type EntityManager, ILike, type Repository } from "typeorm";
import type { IPaginatedResult, IPaginationDto } from "@/shared/dto/IPaginationDto";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { ICreateUserDto } from "@/modules/users/application/dto/ICreateUserDto";
import { Role } from "@/modules/users/domain/enums/Role";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import { User } from "../entities/User";

export class TypeOrmUserRepository implements IUserRepository {
  private getRepository(manager?: EntityManager): Repository<User> {
    return (manager ?? postgresConnection.manager).getRepository(User);
  }

  create(data: ICreateUserDto, manager?: EntityManager): Promise<User> {
    const repository = this.getRepository(manager);
    return repository.save(repository.create(data));
  }

  async findAll({ search, page, limit }: IPaginationDto & { search: string }): Promise<IPaginatedResult<User>> {
    const term = ILike(`%${search}%`);
    const [data, total] = await this.getRepository().findAndCount({
      where: [{ name: term }, { email: term }],
      order: { name: "ASC" },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }

  findById(id: string, manager?: EntityManager): Promise<User | null> {
    return this.getRepository(manager).findOneBy({ id });
  }

  findByEmail(email: string, manager?: EntityManager): Promise<User | null> {
    return this.getRepository(manager).findOneBy({ email });
  }

  save(user: User, manager?: EntityManager): Promise<User> {
    return this.getRepository(manager).save(user);
  }

  existsActiveAdmin(manager?: EntityManager): Promise<boolean> {
    return this.getRepository(manager).existsBy({ role: Role.ADMIN, active: true });
  }

  countActive(): Promise<number> {
    return this.getRepository().countBy({ active: true });
  }

  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T> {
    return postgresConnection.transaction(operation);
  }
}
