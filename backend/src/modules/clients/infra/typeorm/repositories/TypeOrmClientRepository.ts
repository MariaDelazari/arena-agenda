import type { EntityManager, Repository } from "typeorm";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { IFilterPeopleDto } from "@/modules/people/application/dto/IFilterPeopleDto";
import { ClientStatus } from "@/modules/clients/domain/enums/ClientStatus";
import type { IClientRepository } from "@/modules/clients/domain/repositories/IClientRepository";
import { User } from "@/modules/users/infra/typeorm/entities/User";
import { Client } from "../entities/Client";

export class TypeOrmClientRepository implements IClientRepository {
  private getRepository(manager?: EntityManager): Repository<Client> {
    return (manager ?? postgresConnection.manager).getRepository(Client);
  }

  private query(manager?: EntityManager) {
    return this.getRepository(manager)
      .createQueryBuilder("client")
      .innerJoinAndSelect("client.person", "person")
      .leftJoinAndMapOne("client.user", User, "user", "user.person_id = client.person_id");
  }

  async create(data: { personId: string; team: string; status: ClientStatus; active: boolean }, manager: EntityManager): Promise<Client> {
    const repository = this.getRepository(manager);
    const { id } = await repository.save(repository.create(data));
    return (await this.findById(id, manager))!;
  }

  async findAll({ search, active, status, page, limit }: IFilterPeopleDto & { status?: ClientStatus }): Promise<IPaginatedResult<Client>> {
    const query = this.query()
      .where("(person.name ILIKE :term OR person.email ILIKE :term OR user.email ILIKE :term OR person.document LIKE :digits OR client.team ILIKE :term)", {
        term: `%${search}%`,
        digits: `%${search.replace(/\D/g, "") || "-"}%`,
      })
      .orderBy("person.name", "ASC")
      .skip((page - 1) * limit)
      .take(limit);
    if (active !== undefined) query.andWhere("client.active = :active", { active });
    if (status) query.andWhere("client.status = :status", { status });
    const [data, total] = await query.getManyAndCount();
    return { data, total };
  }

  countPending(): Promise<number> {
    return this.getRepository().countBy({ status: ClientStatus.PENDING });
  }

  findById(id: string, manager?: EntityManager): Promise<Client | null> {
    return this.query(manager).where("client.id = :id", { id }).getOne();
  }

  findByPersonId(personId: string, manager?: EntityManager): Promise<Client | null> {
    return this.query(manager).where("client.person_id = :personId", { personId }).getOne();
  }

  save(client: Client, manager: EntityManager): Promise<Client> {
    const { user: _user, ...data } = client;
    return this.getRepository(manager).save(data as Client);
  }

  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T> {
    return postgresConnection.transaction(operation);
  }
}
