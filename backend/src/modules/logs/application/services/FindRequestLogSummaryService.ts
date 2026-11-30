import { today } from "@/shared/utils/time";
import type { RequestLogSummary } from "@/modules/logs/domain/models/RequestLogSummary";
import type { IRequestLogRepository } from "@/modules/logs/domain/repositories/IRequestLogRepository";

export class FindRequestLogSummaryService {
  constructor(private readonly requestLogRepository: IRequestLogRepository) {}

  async execute(): Promise<{ summary: RequestLogSummary; modules: string[] }> {
    const [summary, modules] = await Promise.all([this.requestLogRepository.summary(today()), this.requestLogRepository.listModules()]);
    return { summary, modules };
  }
}
