import type { EntityManager } from "typeorm";
import type { IPersonDto } from "@/modules/people/application/dto/IPersonDto";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { Person } from "../models/Person";
import type { PersonRole, PersonWithRoles } from "../models/PersonWithRoles";

export interface IPersonRepository {
  create(data: IPersonDto, manager: EntityManager): Promise<Person>;
  findAllWithRoles(filter: { search: string; role?: PersonRole; page: number; limit: number }): Promise<IPaginatedResult<PersonWithRoles>>;
  findById(id: string, manager?: EntityManager): Promise<Person | null>;
  findRoles(id: string, manager: EntityManager): Promise<PersonRole[]>;
  findByDocument(document: string, manager?: EntityManager): Promise<Person | null>;
  save(person: Person, manager: EntityManager): Promise<Person>;
  deleteIfWithoutRoles(id: string, manager: EntityManager): Promise<void>;
}
