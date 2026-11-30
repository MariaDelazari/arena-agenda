import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { ICreateRequestLogDto } from "../../application/dto/ICreateRequestLogDto";
import type { IFilterRequestLogsDto } from "../../application/dto/IFilterRequestLogsDto";
import type { RequestLog } from "../models/RequestLog";
import type { RequestLogSummary } from "../models/RequestLogSummary";

export interface IRequestLogRepository {
  create(data: ICreateRequestLogDto): Promise<void>;
  findAll(filter: IFilterRequestLogsDto): Promise<IPaginatedResult<RequestLog>>;
  findById(id: string): Promise<RequestLog | null>;
  summary(today: string): Promise<RequestLogSummary>;
  listModules(): Promise<string[]>;
}
