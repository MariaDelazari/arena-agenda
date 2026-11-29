import type { Gym } from "@/modules/gyms/domain/models/Gym";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";

interface IRequest {
  includeInactive: boolean;
  search: string;
  active?: boolean;
}

export class FindGymsService {
  constructor(private readonly gymRepository: IGymRepository) {}

  async execute({ includeInactive, search, active }: IRequest): Promise<{ gyms: Gym[] }> {
    const gyms = await this.gymRepository.findAll({ search, active: includeInactive ? active : true });
    return { gyms };
  }
}
