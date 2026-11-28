import z from "zod";
import { Role } from "@/modules/users/domain/enums/Role";
import { paginationQuerySchema } from "@/shared/infra/http/schemas/paginationQuerySchema";
import { senhaForteSchema } from "./passwordSchema";

export const atualizarPerfilBodySchema = z
  .object({ name: z.string().trim().min(2).max(100), phone: z.string().trim().max(30) })
  .strict();

export const alterarSenhaBodySchema = z
  .object({ currentPassword: z.string().min(1).max(200), password: senhaForteSchema })
  .strict();

export const criarUsuarioBodySchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.email("Email inválido.").max(254),
    password: senhaForteSchema,
    role: z.enum(Role),
  })
  .strict();

export const alterarAcessoBodySchema = z.object({ role: z.enum(Role), active: z.boolean() }).strict();

export const listarUsuariosQuerySchema = z.object({ ...paginationQuerySchema, search: z.string().max(120).default("") });
