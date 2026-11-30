import type { Paginated, RequestLog, RequestLogFilters, RequestLogSummary } from "../types";
import { api } from "./api";

export async function findRequestLogs(filters: RequestLogFilters): Promise<Paginated<RequestLog>> {
  const params = Object.fromEntries(Object.entries({ ...filters, search: filters.search.trim() }).filter(([, value]) => value !== ""));
  return (await api.get<Paginated<RequestLog>>("/logs", { params })).data;
}

export async function findRequestLogSummary(): Promise<{ summary: RequestLogSummary; modules: string[] }> {
  return (await api.get<{ summary: RequestLogSummary; modules: string[] }>("/logs/summary")).data;
}
