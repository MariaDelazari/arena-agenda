import type { EntityManager } from "typeorm";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { IFilterPeopleDto } from "@/modules/people/application/dto/IFilterPeopleDto";
import type { ClientStatus } from "../enums/ClientStatus";
import type { Client } from "../models/Client";

export interface IClientRepository {
  create(data: { personId: string; team: string; status: ClientStatus; active: boolean }, manager: EntityManager): Promise<Client>;
  findAll(filter: IFilterPeopleDto & { status?: ClientStatus }): Promise<IPaginatedResult<Client>>;
  countPending(): Promise<number>;
  findById(id: string, manager?: EntityManager): Promise<Client | null>;
  findByPersonId(personId: string, manager?: EntityManager): Promise<Client | null>;
  save(client: Client, manager: EntityManager): Promise<Client>;
  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T>;
}
