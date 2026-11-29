import type { EntityManager, Repository } from "typeorm";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { IFilterPeopleDto } from "@/modules/people/application/dto/IFilterPeopleDto";
import type { IEmployeeRepository } from "@/modules/employees/domain/repositories/IEmployeeRepository";
import { User } from "@/modules/users/infra/typeorm/entities/User";
import { Employee } from "../entities/Employee";

export class TypeOrmEmployeeRepository implements IEmployeeRepository {
  private getRepository(manager?: EntityManager): Repository<Employee> {
    return (manager ?? postgresConnection.manager).getRepository(Employee);
  }

  private query(manager?: EntityManager) {
    return this.getRepository(manager)
      .createQueryBuilder("employee")
      .innerJoinAndSelect("employee.person", "person")
      .innerJoinAndSelect("employee.permissionGroup", "permissionGroup")
      .leftJoinAndMapOne("employee.user", User, "user", "user.person_id = employee.person_id");
  }

  async create(data: { personId: string; permissionGroupId: string; hiredOn: string | null }, manager: EntityManager): Promise<Employee> {
    const repository = this.getRepository(manager);
    const { id } = await repository.save(repository.create(data));
    return (await this.findById(id, manager))!;
  }

  async findAll({ search, active, page, limit }: IFilterPeopleDto): Promise<IPaginatedResult<Employee>> {
    const query = this.query()
      .where("(person.name ILIKE :term OR person.email ILIKE :term OR user.email ILIKE :term OR person.document LIKE :digits)", {
        term: `%${search}%`,
        digits: `%${search.replace(/\D/g, "") || "-"}%`,
      })
      .orderBy("person.name", "ASC")
      .skip((page - 1) * limit)
      .take(limit);
    if (active !== undefined) query.andWhere("employee.active = :active", { active });
    const [data, total] = await query.getManyAndCount();
    return { data, total };
  }

  findById(id: string, manager?: EntityManager): Promise<Employee | null> {
    return this.query(manager).where("employee.id = :id", { id }).getOne();
  }

  findByPersonId(personId: string, manager?: EntityManager): Promise<Employee | null> {
    return this.query(manager).where("employee.person_id = :personId", { personId }).getOne();
  }

  save(employee: Employee, manager: EntityManager): Promise<Employee> {
    const { user: _user, ...data } = employee;
    return this.getRepository(manager).save(data as Employee);
  }

  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T> {
    return postgresConnection.transaction(operation);
  }
}
