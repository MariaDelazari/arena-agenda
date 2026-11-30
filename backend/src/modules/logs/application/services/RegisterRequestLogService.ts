import type { IRequestLogRepository } from "@/modules/logs/domain/repositories/IRequestLogRepository";
import type { ICreateRequestLogDto } from "../dto/ICreateRequestLogDto";

export class RegisterRequestLogService {
  constructor(private readonly requestLogRepository: IRequestLogRepository) {}

  execute(data: ICreateRequestLogDto): Promise<void> {
    return this.requestLogRepository.create(data);
  }
}
