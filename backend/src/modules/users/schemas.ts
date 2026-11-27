import { z } from "zod";

export const profileSchema = z
  .object({ name: z.string().trim().min(2).max(100), phone: z.string().trim().max(30) })
  .strict();

export const accessSchema = z.object({ role: z.enum(["ADMIN", "USER"]), active: z.boolean() }).strict();

export const listQuerySchema = z.object({ q: z.string().max(120).default("") });
