import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { RequestLog } from "@/modules/logs/domain/models/RequestLog";
import type { IRequestLogRepository } from "@/modules/logs/domain/repositories/IRequestLogRepository";
import type { IFilterRequestLogsDto } from "../dto/IFilterRequestLogsDto";

export class FindRequestLogsService {
  constructor(private readonly requestLogRepository: IRequestLogRepository) {}

  execute(filter: IFilterRequestLogsDto): Promise<IPaginatedResult<RequestLog>> {
    return this.requestLogRepository.findAll(filter);
  }
}
