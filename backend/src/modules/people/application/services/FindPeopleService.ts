import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { PersonRole, PersonWithRoles } from "@/modules/people/domain/models/PersonWithRoles";
import type { IPersonRepository } from "@/modules/people/domain/repositories/IPersonRepository";

export class FindPeopleService {
  constructor(private readonly personRepository: IPersonRepository) {}

  execute(filter: { search: string; role?: PersonRole; page: number; limit: number }): Promise<IPaginatedResult<PersonWithRoles>> {
    return this.personRepository.findAllWithRoles(filter);
  }
}
