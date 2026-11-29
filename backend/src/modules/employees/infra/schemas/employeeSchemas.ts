import z from "zod";
import { personFields, refineDocument } from "@/modules/people/infra/schemas/personSchema";
import { senhaForteSchema } from "@/modules/users/infra/schemas/passwordSchema";
import { isValidDate } from "@/shared/utils/time";

const person = z.object(personFields).superRefine(refineDocument);
const hiredOn = z.union([z.literal(""), z.string().refine(isValidDate, "Data inválida.")]).default("").transform((value) => value || null);

export const criarFuncionarioBodySchema = z
  .object({
    person,
    permissionGroupId: z.uuid(),
    hiredOn,
    login: z.object({ email: z.email("Email inválido.").max(254), password: senhaForteSchema }).nullable().default(null),
  })
  .strict();

export const atualizarFuncionarioBodySchema = z.object({ person, permissionGroupId: z.uuid(), hiredOn, active: z.boolean() }).strict();
