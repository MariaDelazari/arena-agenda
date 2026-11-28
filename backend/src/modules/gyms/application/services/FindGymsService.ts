import { Role } from "@/modules/users/domain/enums/Role";
import type { Gym } from "@/modules/gyms/domain/models/Gym";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";

interface IRequest {
  role: Role;
  search: string;
  active?: boolean;
}

export class FindGymsService {
  constructor(private readonly gymRepository: IGymRepository) {}

  async execute({ role, search, active }: IRequest): Promise<{ gyms: Gym[] }> {
    const gyms = await this.gymRepository.findAll({ search, active: role === Role.ADMIN ? active : true });
    return { gyms };
  }
}
