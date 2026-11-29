import { AppError } from "@/shared/errors/AppError";
import type { Sponsor } from "@/modules/sponsors/domain/models/Sponsor";
import type { ISponsorRepository } from "@/modules/sponsors/domain/repositories/ISponsorRepository";

export class FindSponsorByIdService {
  constructor(private readonly sponsorRepository: ISponsorRepository) {}

  async execute({ id }: { id: string }): Promise<{ sponsor: Sponsor }> {
    const sponsor = await this.sponsorRepository.findById(id);
    if (!sponsor) throw new AppError("Patrocinador não encontrado.", 404);
    return { sponsor };
  }
}
