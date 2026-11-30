import { AppError } from "@/shared/errors/AppError";
import type { RequestLog } from "@/modules/logs/domain/models/RequestLog";
import type { IRequestLogRepository } from "@/modules/logs/domain/repositories/IRequestLogRepository";

export class FindRequestLogByIdService {
  constructor(private readonly requestLogRepository: IRequestLogRepository) {}

  async execute({ id }: { id: string }): Promise<{ log: RequestLog }> {
    const log = await this.requestLogRepository.findById(id);
    if (!log) throw new AppError("Log não encontrado.", 404);
    return { log };
  }
}
