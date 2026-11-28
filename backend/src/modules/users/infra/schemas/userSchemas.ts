import z from "zod";
import { Role } from "@/modules/users/domain/enums/Role";
import { senhaForteSchema } from "./passwordSchema";

export const atualizarPerfilBodySchema = z
  .object({ name: z.string().trim().min(2).max(100), phone: z.string().trim().max(30) })
  .strict();

export const alterarSenhaBodySchema = z
  .object({ currentPassword: z.string().min(1).max(200), password: senhaForteSchema })
  .strict();

export const alterarAcessoBodySchema = z.object({ role: z.enum(Role), active: z.boolean() }).strict();

export const listarUsuariosQuerySchema = z.object({ search: z.string().max(120).default("") });
