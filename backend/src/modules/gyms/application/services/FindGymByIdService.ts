import type { EntityManager } from "typeorm";
import { AppError } from "@/shared/errors/AppError";
import type { Gym } from "@/modules/gyms/domain/models/Gym";
import type { IGymRepository } from "@/modules/gyms/domain/repositories/IGymRepository";

export class FindGymByIdService {
  constructor(private readonly gymRepository: IGymRepository) {}

  async execute({ id, forUpdate = false }: { id: string; forUpdate?: boolean }, manager?: EntityManager): Promise<{ gym: Gym }> {
    const gym = forUpdate && manager ? await this.gymRepository.findByIdForUpdate(id, manager) : await this.gymRepository.findById(id, manager);

    if (!gym) throw new AppError("Ginásio não encontrado.", 404);

    return { gym };
  }
}
