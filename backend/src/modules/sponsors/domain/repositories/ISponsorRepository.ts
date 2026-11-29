import type { EntityManager } from "typeorm";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { IFilterPeopleDto } from "@/modules/people/application/dto/IFilterPeopleDto";
import type { Sponsor } from "../models/Sponsor";

export interface ISponsorRepository {
  create(data: { personId: string; contribution: string; active: boolean }, manager: EntityManager): Promise<Sponsor>;
  findAll(filter: IFilterPeopleDto): Promise<IPaginatedResult<Sponsor>>;
  findById(id: string, manager?: EntityManager): Promise<Sponsor | null>;
  findByPersonId(personId: string, manager?: EntityManager): Promise<Sponsor | null>;
  save(sponsor: Sponsor, manager: EntityManager): Promise<Sponsor>;
  delete(id: string, manager: EntityManager): Promise<void>;
  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T>;
}
