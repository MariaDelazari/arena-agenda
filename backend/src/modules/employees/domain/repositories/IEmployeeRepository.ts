import type { EntityManager } from "typeorm";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { IFilterPeopleDto } from "@/modules/people/application/dto/IFilterPeopleDto";
import type { Employee } from "../models/Employee";

export interface IEmployeeRepository {
  create(data: { personId: string; permissionGroupId: string; hiredOn: string | null }, manager: EntityManager): Promise<Employee>;
  findAll(filter: IFilterPeopleDto): Promise<IPaginatedResult<Employee>>;
  findById(id: string, manager?: EntityManager): Promise<Employee | null>;
  findByPersonId(personId: string, manager?: EntityManager): Promise<Employee | null>;
  save(employee: Employee, manager: EntityManager): Promise<Employee>;
  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T>;
}
