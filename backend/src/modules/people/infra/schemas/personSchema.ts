import z from "zod";
import { PersonKind } from "@/modules/people/domain/enums/PersonKind";
import { isValidDocument, onlyDigits } from "@/modules/people/domain/utils/document";

export const personFields = {
  kind: z.enum(PersonKind).default(PersonKind.FISICA),
  name: z.string().trim().min(2).max(150),
  tradeName: z.string().trim().max(150).default(""),
  document: z
    .string()
    .trim()
    .max(20)
    .default("")
    .transform((value) => onlyDigits(value) || null),
  email: z.union([z.literal(""), z.email("Email inválido.").max(254)]).default(""),
  phone: z.string().trim().max(30).default(""),
  notes: z.string().trim().max(2000).default(""),
};

export function refineDocument(data: { kind: PersonKind; document: string | null }, context: z.RefinementCtx) {
  if (data.document && !isValidDocument(data.kind, data.document)) {
    context.addIssue({ code: "custom", path: ["document"], message: data.kind === PersonKind.FISICA ? "CPF inválido." : "CNPJ inválido." });
  }
}
