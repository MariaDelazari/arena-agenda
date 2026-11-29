import type { EntityManager, Repository } from "typeorm";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import type { ICreateUserDto } from "@/modules/users/application/dto/ICreateUserDto";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import { User } from "../entities/User";

export class TypeOrmUserRepository implements IUserRepository {
  private getRepository(manager?: EntityManager): Repository<User> {
    return (manager ?? postgresConnection.manager).getRepository(User);
  }

  async create(data: ICreateUserDto, manager?: EntityManager): Promise<User> {
    const repository = this.getRepository(manager);
    const { id } = await repository.save(repository.create(data));
    return (await this.findById(id, manager))!;
  }

  findById(id: string, manager?: EntityManager): Promise<User | null> {
    return this.getRepository(manager).findOneBy({ id });
  }

  findByEmail(email: string, manager?: EntityManager): Promise<User | null> {
    return this.getRepository(manager).findOneBy({ email });
  }

  findByPersonId(personId: string, manager?: EntityManager): Promise<User | null> {
    return this.getRepository(manager).findOneBy({ personId });
  }

  async findPermissions(personId: string): Promise<Permissions[]> {
    const rows: { permissions: Permissions[] }[] = await postgresConnection.query(
      `SELECT g.permissions FROM employees e JOIN permission_groups g ON g.id = e.permission_group_id
        WHERE e.person_id = $1 AND e.active AND g.active`,
      [personId],
    );
    return rows[0]?.permissions ?? [];
  }

  save(user: User, manager?: EntityManager): Promise<User> {
    return this.getRepository(manager).save(user);
  }

  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T> {
    return postgresConnection.transaction(operation);
  }
}
