import type { NextFunction, Request, Response } from "express";
import { QueryFailedError } from "typeorm";
import { ZodError } from "zod";
import { AppError } from "../../../errors/AppError";

const MENSAGENS_CORPO_INVALIDO: Record<string, string> = {
  "entity.parse.failed": "O corpo da requisição não é um JSON válido.",
  "entity.too.large": "O corpo da requisição excede o tamanho permitido.",
};

/** Restrições do PostgreSQL que podem falhar em operações simultâneas. */
const MENSAGENS_RESTRICAO: Record<string, string> = {
  PK_occupied_slots: "O horário acabou de ser ocupado. Atualize a disponibilidade.",
  UQ_users_email: "Este email já está cadastrado.",
};

function isCorpoInvalido(err: Error): err is Error & { type: string; status: number } {
  const { type, status } = err as Partial<{ type: string; status: number }>;
  return typeof type === "string" && typeof status === "number" && status >= 400 && status < 500;
}

export function errorHandler(err: Error, _request: Request, response: Response, _next: NextFunction) {
  if (isCorpoInvalido(err)) {
    return response.status(err.status).json({
      status: "error",
      message: MENSAGENS_CORPO_INVALIDO[err.type] ?? "Não foi possível ler o corpo da requisição.",
    });
  }

  if (err instanceof ZodError) {
    return response.status(400).json({
      status: "error",
      message: "Erro de validação",
      errors: err.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
    });
  }

  if (err instanceof AppError) {
    return response.status(err.statusCode).json({ status: "error", message: err.message });
  }

  if (err instanceof QueryFailedError) {
    const { code, constraint } = err.driverError as { code?: string; constraint?: string };
    const message = constraint ? MENSAGENS_RESTRICAO[constraint] : undefined;
    if (message) return response.status(409).json({ status: "error", message });
    if (code === "23503") {
      return response.status(409).json({ status: "error", message: "O registro possui vínculos e não pode ser excluído." });
    }
  }

  console.error(err);

  return response.status(500).json({ status: "error", message: "Erro interno do servidor." });
}
