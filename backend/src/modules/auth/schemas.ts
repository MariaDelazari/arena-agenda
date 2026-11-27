import { z } from "zod";

const email = z.string().trim().email("Email inválido.").max(254);
const bytes = (value: string) => new TextEncoder().encode(value).length;

/** bcrypt considera somente os primeiros 72 bytes; senhas maiores são recusadas. */
export const newPassword = z
  .string()
  .min(12, "Use uma senha com pelo menos 12 caracteres.")
  .refine((value) => bytes(value) <= 72, "A senha pode ter até 72 bytes.");
const currentPassword = z.string().min(1).refine((value) => bytes(value) <= 72, "A senha pode ter até 72 bytes.");

export const registerSchema = z.object({ name: z.string().trim().min(2).max(100), email, password: newPassword }).strict();
export const loginSchema = z.object({ email, password: currentPassword }).strict();
export const passwordSchema = z.object({ currentPassword, password: newPassword }).strict();
