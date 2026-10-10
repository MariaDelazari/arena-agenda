import { ZodError } from "zod";
import { AppError, ensure } from "../domain/errors";
export async function jsonBody(request: Request): Promise<unknown> {
  ensure(
    request.headers.get("content-type")?.split(";")[0] === "application/json",
    "INVALID_CONTENT_TYPE",
    "Envie dados em formato JSON.",
    415,
  );
  ensure(
    Number(request.headers.get("content-length") ?? 0) <= 32768,
    "PAYLOAD_TOO_LARGE",
    "O formulário excede o limite permitido.",
    413,
  );
  const raw = await request.text();
  ensure(
    new TextEncoder().encode(raw).length <= 32768,
    "PAYLOAD_TOO_LARGE",
    "O formulário excede o limite permitido.",
    413,
  );
  try {
    return JSON.parse(raw);
  } catch {
    throw new AppError("INVALID_JSON", "O JSON enviado é inválido.");
  }
}
const databaseErrors: Record<string, [string, string, number]> = {
  "occupied_slots.gym_id": [
    "SLOT_CONFLICT",
    "O horário acabou de ser ocupado. Atualize a disponibilidade.",
    409,
  ],
  gyms_version_ck: [
    "STALE_VERSION",
    "O ginásio foi alterado. Atualize a página.",
    409,
  ],
  users_version_ck: [
    "STALE_VERSION",
    "O usuário foi alterado. Atualize a página.",
    409,
  ],
  entries_version_ck: [
    "STALE_VERSION",
    "O agendamento foi alterado. Atualize a página.",
    409,
  ],
  STALE_VERSION: [
    "STALE_VERSION",
    "O registro foi alterado por outra pessoa. Atualize antes de salvar.",
    409,
  ],
  STALE_POLICY: [
    "STALE_POLICY",
    "As regras do ginásio mudaram. Consulte novamente a disponibilidade.",
    409,
  ],
  FUTURE_BOOKINGS: [
    "FUTURE_BOOKINGS",
    "Esta alteração invalidaria agendamentos futuros. Cancele ou remarque antes.",
    409,
  ],
  GYM_INACTIVE: ["GYM_INACTIVE", "O ginásio está inativo.", 409],
  USER_INACTIVE: ["USER_INACTIVE", "O usuário está inativo.", 403],
  USER_FUTURE_BOOKINGS: [
    "USER_FUTURE_BOOKINGS",
    "O usuário tem agendamentos futuros. Cancele ou remarque antes de inativar.",
    409,
  ],
  LAST_ADMIN: [
    "LAST_ADMIN",
    "É necessário manter um administrador ativo.",
    409,
  ],
  OUTSIDE_HOURS: [
    "OUTSIDE_HOURS",
    "O intervalo está fora do funcionamento atual.",
    409,
  ],
  INVALID_DURATION: ["INVALID_DURATION", "A duração não é permitida.", 400],
  MIN_LEAD: ["MIN_LEAD", "O horário não atende à antecedência mínima.", 409],
  MAX_LEAD: ["MAX_LEAD", "A data excede a antecedência máxima.", 409],
  ENTRY_CANCELLED: ["ENTRY_LOCKED", "Este agendamento já foi cancelado.", 409],
  ENTRY_STARTED: ["ENTRY_LOCKED", "Este agendamento já foi iniciado.", 409],
  "users.subject": ["ACCOUNT_EXISTS", "Esta conta já está cadastrada.", 409],
  "users.email": ["ACCOUNT_EXISTS", "Este email já está cadastrado.", 409],
  "FOREIGN KEY constraint": [
    "HAS_HISTORY",
    "O registro possui vínculos e não pode ser excluído.",
    409,
  ],
};
export function errorResponse(error: unknown): Response {
  if (error instanceof ZodError)
    return Response.json(
      {
        error: {
          code: "VALIDATION",
          message: error.issues
            .map((i) => `${i.path.join(".")}: ${i.message}`)
            .join(" · "),
        },
      },
      { status: 400 },
    );
  if (error instanceof AppError)
    return Response.json(
      { error: { code: error.code, message: error.message } },
      { status: error.status },
    );
  const message =
    error instanceof Error
      ? error.message + " " + String(error.cause ?? "")
      : "";
  for (const [marker, [code, text, status]] of Object.entries(databaseErrors))
    if (message.includes(marker))
      return Response.json({ error: { code, message: text } }, { status });
  const reference = crypto.randomUUID();
  console.error(
    JSON.stringify({
      event: "request_failed",
      reference,
      type: error instanceof Error ? error.name : "unknown",
    }),
  );
  return Response.json(
    {
      error: {
        code: "INTERNAL",
        message: `Não foi possível concluir. Referência: ${reference}`,
      },
    },
    { status: 500 },
  );
}
