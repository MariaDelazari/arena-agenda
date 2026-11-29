import z from "zod";
import { senhaForteSchema } from "./passwordSchema";

export const atualizarPerfilBodySchema = z
  .object({ name: z.string().trim().min(2).max(150), phone: z.string().trim().max(30) })
  .strict();

export const alterarSenhaBodySchema = z
  .object({ currentPassword: z.string().min(1).max(200), password: senhaForteSchema })
  .strict();
