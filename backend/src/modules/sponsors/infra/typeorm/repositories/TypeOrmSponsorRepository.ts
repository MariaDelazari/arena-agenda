import type { EntityManager, Repository } from "typeorm";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { IFilterPeopleDto } from "@/modules/people/application/dto/IFilterPeopleDto";
import type { ISponsorRepository } from "@/modules/sponsors/domain/repositories/ISponsorRepository";
import { Sponsor } from "../entities/Sponsor";

export class TypeOrmSponsorRepository implements ISponsorRepository {
  private getRepository(manager?: EntityManager): Repository<Sponsor> {
    return (manager ?? postgresConnection.manager).getRepository(Sponsor);
  }

  async create(data: { personId: string; contribution: string; active: boolean }, manager: EntityManager): Promise<Sponsor> {
    const repository = this.getRepository(manager);
    const { id } = await repository.save(repository.create(data));
    return (await this.findById(id, manager))!;
  }

  async findAll({ search, active, page, limit }: IFilterPeopleDto): Promise<IPaginatedResult<Sponsor>> {
    const query = this.getRepository()
      .createQueryBuilder("sponsor")
      .innerJoinAndSelect("sponsor.person", "person")
      .where("(person.name ILIKE :term OR person.trade_name ILIKE :term OR person.email ILIKE :term OR person.document LIKE :digits)", {
        term: `%${search}%`,
        digits: `%${search.replace(/\D/g, "") || "-"}%`,
      })
      .orderBy("person.name", "ASC")
      .skip((page - 1) * limit)
      .take(limit);
    if (active !== undefined) query.andWhere("sponsor.active = :active", { active });
    const [data, total] = await query.getManyAndCount();
    return { data, total };
  }

  findById(id: string, manager?: EntityManager): Promise<Sponsor | null> {
    return this.getRepository(manager).findOneBy({ id });
  }

  findByPersonId(personId: string, manager?: EntityManager): Promise<Sponsor | null> {
    return this.getRepository(manager).findOneBy({ personId });
  }

  save(sponsor: Sponsor, manager: EntityManager): Promise<Sponsor> {
    return this.getRepository(manager).save(sponsor);
  }

  async delete(id: string, manager: EntityManager): Promise<void> {
    await this.getRepository(manager).delete({ id });
  }

  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T> {
    return postgresConnection.transaction(operation);
  }
}
