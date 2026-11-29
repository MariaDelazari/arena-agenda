import type { EntityManager, Repository } from "typeorm";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { IPersonDto } from "@/modules/people/application/dto/IPersonDto";
import type { PersonRole, PersonWithRoles } from "@/modules/people/domain/models/PersonWithRoles";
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

  async findAllWithRoles({ search, role, page, limit }: { search: string; role?: PersonRole; page: number; limit: number }): Promise<IPaginatedResult<PersonWithRoles>> {
    const roleFilter = { employee: "e.id IS NOT NULL", client: "c.id IS NOT NULL", sponsor: "s.id IS NOT NULL" };
    const from = `FROM people p
      LEFT JOIN employees e ON e.person_id = p.id
      LEFT JOIN clients c ON c.person_id = p.id
      LEFT JOIN sponsors s ON s.person_id = p.id
      LEFT JOIN users u ON u.person_id = p.id
     WHERE (p.name ILIKE $1 OR p.trade_name ILIKE $1 OR p.email ILIKE $1 OR p.document LIKE $2)
       ${role ? `AND ${roleFilter[role]}` : ""}`;
    const params = [`%${search}%`, `%${search.replace(/\D/g, "") || "-"}%`];
    const data: PersonWithRoles[] = await postgresConnection.query(
      `SELECT p.id, p.kind, p.name, p.trade_name AS "tradeName", p.document, p.email, p.phone, p.notes,
              e.id AS "employeeId", c.id AS "clientId", s.id AS "sponsorId", u.email AS "loginEmail"
         ${from} ORDER BY p.name LIMIT $3 OFFSET $4`,
      [...params, limit, (page - 1) * limit],
    );
    const [{ total }]: { total: number }[] = await postgresConnection.query(`SELECT count(*)::int AS total ${from}`, params);
    return { data, total };
  }

  findById(id: string, manager?: EntityManager): Promise<Person | null> {
    return this.getRepository(manager).findOneBy({ id });
  }

  async findRoles(id: string, manager: EntityManager): Promise<PersonRole[]> {
    const [row]: { employee: boolean; client: boolean; sponsor: boolean }[] = await manager.query(
      `SELECT EXISTS (SELECT 1 FROM employees WHERE person_id = $1) AS employee,
              EXISTS (SELECT 1 FROM clients WHERE person_id = $1) AS client,
              EXISTS (SELECT 1 FROM sponsors WHERE person_id = $1) AS sponsor`,
      [id],
    );
    return (["employee", "client", "sponsor"] as const).filter((role) => row[role]);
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
