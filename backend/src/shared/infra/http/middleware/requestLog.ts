import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { actionOf, isKnownRoute, moduleOf, sanitize, truncate } from "@/modules/logs/domain/utils/describeRequest";
import { makeRegisterRequestLogService } from "@/modules/logs/infra/factories/makeRequestLogServices";

const LOGGED_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const IGNORED_ROUTES = new Set(["/auth/refresh"]);

function detailsOf(request: Request): Record<string, unknown> | null {
  const details: Record<string, unknown> = {};
  if (request.query && Object.keys(request.query).length) details.query = sanitize(request.query);
  if (request.body && typeof request.body === "object" && Object.keys(request.body).length) details.body = sanitize(request.body);
  return Object.keys(details).length ? details : null;
}

export function requestLog(request: Request, response: Response, next: NextFunction) {
  const route = request.path;
  if (!LOGGED_METHODS.has(request.method) || IGNORED_ROUTES.has(route) || !isKnownRoute(route)) return next();

  const started = process.hrtime.bigint();
  const requestId = randomUUID();
  response.setHeader("X-Request-Id", requestId);

  response.once("finish", () => {
    if (response.locals.unknownRoute) return;
    const user = request.user as Request["user"] | undefined;
    const attemptedEmail = route.startsWith("/auth") && typeof request.body?.email === "string" ? request.body.email : null;
    const userAgent = request.get("user-agent");

    makeRegisterRequestLogService()
      .execute({
        requestId,
        userId: user?.id ?? null,
        userEmail: user?.email ?? (attemptedEmail ? truncate(attemptedEmail, 255) : null),
        userName: user?.name ? truncate(user.name, 255) : null,
        method: request.method,
        route: truncate(route, 500),
        module: truncate(moduleOf(route), 100),
        action: truncate(actionOf(request.method, route), 100),
        statusCode: response.statusCode,
        success: response.statusCode < 400,
        durationMs: Math.round(Number(process.hrtime.bigint() - started) / 1_000_000),
        ip: request.ip ? truncate(request.ip, 64) : null,
        userAgent: userAgent ? truncate(userAgent, 500) : null,
        details: detailsOf(request),
      })
      .catch((error: unknown) => console.error("Falha ao registrar o log da requisição:", error));
  });

  return next();
}
