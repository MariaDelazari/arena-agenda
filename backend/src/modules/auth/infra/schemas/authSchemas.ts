import z from "zod";
import { senhaForteSchema } from "@/modules/users/infra/schemas/passwordSchema";

const email = z.email("Email inválido.").max(254);

export const loginBodySchema = z.object({ email, password: z.string().min(1).max(200) }).strict();

export const registerBodySchema = z
  .object({ name: z.string().trim().min(2).max(100), email, password: senhaForteSchema })
  .strict();
