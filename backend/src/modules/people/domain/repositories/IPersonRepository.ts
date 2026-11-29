import type { EntityManager } from "typeorm";
import type { IPersonDto } from "@/modules/people/application/dto/IPersonDto";
import type { Person } from "../models/Person";

export interface IPersonRepository {
  create(data: IPersonDto, manager: EntityManager): Promise<Person>;
  findById(id: string, manager?: EntityManager): Promise<Person | null>;
  findByDocument(document: string, manager?: EntityManager): Promise<Person | null>;
  save(person: Person, manager: EntityManager): Promise<Person>;
  deleteIfWithoutRoles(id: string, manager: EntityManager): Promise<void>;
}
