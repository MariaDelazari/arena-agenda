export type RequestLogDetails = Record<string, unknown>;

export interface RequestLog {
  id: string;
  requestId: string;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  method: string;
  route: string;
  module: string;
  action: string;
  statusCode: number;
  success: boolean;
  durationMs: number;
  ip: string | null;
  userAgent: string | null;
  details: RequestLogDetails | null;
  createdAt: Date;
}
