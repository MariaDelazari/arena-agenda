import type { NextFunction, Request, Response } from "express";
import { QueryFailedError } from "typeorm";
import { ZodError } from "zod";
import { AppError } from "../../../errors/AppError";

/** Restrições do PostgreSQL traduzidas para mensagens de negócio. */
const constraintErrors: Record<string, [string, string]> = {
  PK_occupied_slots: ["SLOT_CONFLICT", "O horário acabou de ser ocupado. Atualize a disponibilidade."],
  UQ_users_email: ["ACCOUNT_EXISTS", "Este email já está cadastrado."],
  UQ_date_exceptions_gym_date: ["EXCEPTION_EXISTS", "Já existe uma exceção nesta data."],
};

function send(response: Response, status: number, code: string, message: string) {
  return response.status(status).json({ code, message });
}

export function errorHandler(error: Error, _request: Request, response: Response, _next: NextFunction) {
  if (error instanceof AppError) return send(response, error.statusCode, error.code, error.message);

  if (error instanceof ZodError) {
    const message = error.issues.map((issue) => `${issue.path.join(".") || "dados"}: ${issue.message}`).join(" · ");
    return send(response, 400, "VALIDATION", message);
  }

  if ("type" in error && error.type === "entity.parse.failed") {
    return send(response, 400, "INVALID_JSON", "O JSON enviado é inválido.");
  }
  if ("type" in error && error.type === "entity.too.large") {
    return send(response, 413, "PAYLOAD_TOO_LARGE", "O formulário excede o limite permitido.");
  }

  if (error instanceof QueryFailedError) {
    const { code, constraint } = error.driverError as { code?: string; constraint?: string };
    const known = constraint ? constraintErrors[constraint] : undefined;
    if (known) return send(response, 409, ...known);
    if (code === "23503") return send(response, 409, "HAS_HISTORY", "O registro possui vínculos e não pode ser excluído.");
  }

  console.error(error);
  return send(response, 500, "INTERNAL", "Não foi possível concluir a operação.");
}
