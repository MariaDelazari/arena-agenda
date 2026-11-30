import { FindRequestLogByIdService } from "@/modules/logs/application/services/FindRequestLogByIdService";
import { FindRequestLogSummaryService } from "@/modules/logs/application/services/FindRequestLogSummaryService";
import { FindRequestLogsService } from "@/modules/logs/application/services/FindRequestLogsService";
import { RegisterRequestLogService } from "@/modules/logs/application/services/RegisterRequestLogService";
import { makeRequestLogRepository } from "./makeRequestLogRepository";

export function makeRegisterRequestLogService() {
  return new RegisterRequestLogService(makeRequestLogRepository());
}

export function makeFindRequestLogsService() {
  return new FindRequestLogsService(makeRequestLogRepository());
}

export function makeFindRequestLogByIdService() {
  return new FindRequestLogByIdService(makeRequestLogRepository());
}

export function makeFindRequestLogSummaryService() {
  return new FindRequestLogSummaryService(makeRequestLogRepository());
}
