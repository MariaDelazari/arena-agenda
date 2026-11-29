import type { EntityManager, Repository } from "typeorm";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { IPersonDto } from "@/modules/people/application/dto/IPersonDto";
import type { IPersonRepository } from "@/modules/people/domain/repositories/IPersonRepository";
import { Person } from "../entities/Person";

export class TypeOrmPersonRepository implements IPersonRepository {
  private getRepository(manager?: EntityManager): Repository<Person> {
    return (manager ?? postgresConnection.manager).getRepository(Person);
  }

  create(data: IPersonDto, manager: EntityManager): Promise<Person> {
    const repository = this.getRepository(manager);
    return repository.save(repository.create(data));
  }

  findById(id: string, manager?: EntityManager): Promise<Person | null> {
    return this.getRepository(manager).findOneBy({ id });
  }

  findByDocument(document: string, manager?: EntityManager): Promise<Person | null> {
    return this.getRepository(manager).findOneBy({ document });
  }

  save(person: Person, manager: EntityManager): Promise<Person> {
    return this.getRepository(manager).save(person);
  }

  async deleteIfWithoutRoles(id: string, manager: EntityManager): Promise<void> {
    await manager.query(
      `DELETE FROM people p WHERE p.id = $1
         AND NOT EXISTS (SELECT 1 FROM employees WHERE person_id = p.id)
         AND NOT EXISTS (SELECT 1 FROM clients WHERE person_id = p.id)
         AND NOT EXISTS (SELECT 1 FROM sponsors WHERE person_id = p.id)
         AND NOT EXISTS (SELECT 1 FROM users WHERE person_id = p.id)`,
      [id],
    );
  }
}
