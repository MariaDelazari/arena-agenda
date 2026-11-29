import z from "zod";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";

export const grupoPermissaoBodySchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().max(255).default(""),
    active: z.boolean().default(true),
    permissions: z.array(z.enum(Permissions)).max(100).transform((items) => [...new Set(items)]),
  })
  .strict();

export const listarGruposQuerySchema = z.object({
  search: z.string().max(100).default(""),
  active: z.enum(["true", "false"]).optional().transform((value) => (value === undefined ? undefined : value === "true")),
});
