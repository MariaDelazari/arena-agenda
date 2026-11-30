import z from "zod";
import { paginationQuerySchema } from "@/shared/infra/http/schemas/paginationQuerySchema";
import { isValidDate } from "@/shared/utils/time";

const date = z.string().refine(isValidDate, "Data inválida.").optional();

export const requestLogsQuerySchema = z
  .object({
    ...paginationQuerySchema,
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).default(""),
    module: z.string().trim().min(1).max(100).optional(),
    method: z.enum(["POST", "PUT", "PATCH", "DELETE"]).optional(),
    success: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    dateFrom: date,
    dateTo: date,
  })
  .strict()
  .refine((data) => !data.dateFrom || !data.dateTo || data.dateFrom <= data.dateTo, {
    message: "A data final deve ser igual ou posterior à inicial.",
    path: ["dateTo"],
  });
