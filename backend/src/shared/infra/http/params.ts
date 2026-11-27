import type { Request } from "express";
import { z } from "zod";

const uuid = z.string().uuid("Identificador inválido.");

/** Lê e valida um parâmetro de rota UUID (por padrão, ":id"). */
export function idParam(request: Request, name = "id"): string {
  return uuid.parse(request.params[name]);
}
