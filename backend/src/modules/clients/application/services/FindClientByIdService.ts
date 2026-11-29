import { AppError } from "@/shared/errors/AppError";
import type { Client } from "@/modules/clients/domain/models/Client";
import type { IClientRepository } from "@/modules/clients/domain/repositories/IClientRepository";

export class FindClientByIdService {
  constructor(private readonly clientRepository: IClientRepository) {}

  async execute({ id }: { id: string }): Promise<{ client: Client }> {
    const client = await this.clientRepository.findById(id);
    if (!client) throw new AppError("Cliente não encontrado.", 404);
    return { client };
  }
}
