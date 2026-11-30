import type { RequestLog } from "@/modules/logs/domain/models/RequestLog";

export class RequestLogViewModel {
  static toHTTP(log: RequestLog) {
    return {
      id: log.id,
      requestId: log.requestId,
      user: log.userEmail || log.userName ? { id: log.userId, name: log.userName, email: log.userEmail } : null,
      method: log.method,
      route: log.route,
      module: log.module,
      action: log.action,
      statusCode: log.statusCode,
      success: log.success,
      durationMs: log.durationMs,
      ip: log.ip,
      userAgent: log.userAgent,
      details: log.details,
      createdAt: log.createdAt.toISOString(),
    };
  }

  static toHTTPList(logs: RequestLog[], meta: { page: number; limit: number; total: number }) {
    return { data: logs.map(RequestLogViewModel.toHTTP), meta };
  }
}
