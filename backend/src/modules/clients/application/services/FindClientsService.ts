import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { Client } from "@/modules/clients/domain/models/Client";
import type { IClientRepository } from "@/modules/clients/domain/repositories/IClientRepository";
import type { IFilterPeopleDto } from "@/modules/people/application/dto/IFilterPeopleDto";

export class FindClientsService {
  constructor(private readonly clientRepository: IClientRepository) {}

  execute(filter: IFilterPeopleDto): Promise<IPaginatedResult<Client>> {
    return this.clientRepository.findAll(filter);
  }
}
