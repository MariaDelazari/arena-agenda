import z from "zod";
import { personFields, refineDocument } from "@/modules/people/infra/schemas/personSchema";

export const patrocinadorBodySchema = z
  .object({
    person: z.object(personFields).superRefine(refineDocument),
    contribution: z.string().trim().max(2000).default(""),
    active: z.boolean().default(true),
  })
  .strict();
