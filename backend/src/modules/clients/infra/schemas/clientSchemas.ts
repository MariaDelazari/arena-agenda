import z from "zod";
import { ClientStatus } from "@/modules/clients/domain/enums/ClientStatus";
import { listarPessoasQuerySchema } from "@/modules/people/infra/schemas/paginatedPeopleQuerySchema";
import { personFields, refineDocument } from "@/modules/people/infra/schemas/personSchema";
import { senhaForteSchema } from "@/modules/users/infra/schemas/passwordSchema";

const person = z.object(personFields).superRefine(refineDocument);
const team = z.string().trim().max(120).default("");

export const criarClienteBodySchema = z
  .object({
    person,
    team,
    login: z.object({ email: z.email("Email inválido.").max(254), password: senhaForteSchema }).nullable().default(null),
  })
  .strict();

export const atualizarClienteBodySchema = z.object({ person, team, active: z.boolean() }).strict();

export const listarClientesQuerySchema = listarPessoasQuerySchema.extend({ status: z.enum(ClientStatus).optional() });
