import type { RequestLog } from "../../domain/models/RequestLog";

export type ICreateRequestLogDto = Omit<RequestLog, "id" | "createdAt">;
