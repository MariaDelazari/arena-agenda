import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { IFilterPeopleDto } from "@/modules/people/application/dto/IFilterPeopleDto";
import type { Sponsor } from "@/modules/sponsors/domain/models/Sponsor";
import type { ISponsorRepository } from "@/modules/sponsors/domain/repositories/ISponsorRepository";

export class FindSponsorsService {
  constructor(private readonly sponsorRepository: ISponsorRepository) {}

  execute(filter: IFilterPeopleDto): Promise<IPaginatedResult<Sponsor>> {
    return this.sponsorRepository.findAll(filter);
  }
}
