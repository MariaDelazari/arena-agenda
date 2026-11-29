import z from "zod";
import { paginationQuerySchema } from "@/shared/infra/http/schemas/paginationQuerySchema";

export const listarPessoasQuerySchema = z.object({
  ...paginationQuerySchema,
  search: z.string().max(120).default(""),
  active: z.enum(["true", "false"]).optional().transform((value) => (value === undefined ? undefined : value === "true")),
});

export const listarCadastroPessoasQuerySchema = z.object({
  ...paginationQuerySchema,
  search: z.string().max(120).default(""),
  role: z.enum(["employee", "client", "sponsor"]).optional(),
});
