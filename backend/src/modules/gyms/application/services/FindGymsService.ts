import { Role } from "../../../users/domain/enums/Role";
import type { Gym } from "../../domain/models/Gym";
import type { IGymRepository } from "../../domain/repositories/IGymRepository";

interface IRequest {
  role: Role;
  search: string;
  active?: boolean;
}

export class FindGymsService {
  constructor(private readonly gymRepository: IGymRepository) {}

  async execute({ role, search, active }: IRequest): Promise<{ gyms: Gym[] }> {
    // Usuários comuns veem somente ginásios ativos.
    const gyms = await this.gymRepository.findAll({ search, active: role === Role.ADMIN ? active : true });
    return { gyms };
  }
}
