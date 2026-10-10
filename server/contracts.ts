import { z } from "zod";
import { isTimezone, isValidDate } from "../domain/time";
const date = z.string().refine(isValidDate, "Data inválida.");
const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const password = z
  .string()
  .min(12, "Use uma senha com pelo menos 12 caracteres.")
  .refine(
    (v) => new TextEncoder().encode(v).length <= 72,
    "A senha pode ter até 72 bytes.",
  );
const existingPassword = z
  .string()
  .min(1)
  .refine(
    (v) => new TextEncoder().encode(v).length <= 72,
    "A senha pode ter até 72 bytes.",
  );
const minute = z
  .number()
  .int()
  .min(0)
  .max(1440)
  .refine((v) => v % 30 === 0, "Use horários de 30 em 30 minutos.");
const window = z.object({ opens: minute, closes: minute }).strict();
const email = z.string().trim().email("Email inválido.").max(254);
export const registerSchema = z
  .object({ name: text(2, 100), email, password })
  .strict();
export const loginSchema = z
  .object({
    email,
    password: existingPassword,
  })
  .strict();
export const profileSchema = z
  .object({
    name: text(2, 100),
    phone: text(0, 30),
    version: z.number().int().positive(),
  })
  .strict();
export const passwordSchema = z
  .object({ currentPassword: existingPassword, password })
  .strict();
export const gymSchema = z
  .object({
    name: text(2, 120),
    description: text(0, 2000).default(""),
    address: text(3, 300),
    capacity: z.number().int().positive().max(100000).nullable().default(null),
    sports: z.array(text(1, 50)).max(20).default([]),
    resources: z.array(text(1, 80)).max(30).default([]),
    timezone: z
      .string()
      .refine(isTimezone, "Fuso IANA inválido.")
      .default("America/Sao_Paulo"),
    active: z.boolean().default(true),
    durations: z
      .array(
        z
          .number()
          .int()
          .min(30)
          .max(480)
          .refine((v) => v % 30 === 0),
      )
      .min(1)
      .max(16)
      .default([30, 60, 90, 120]),
    minLeadMinutes: z.number().int().min(0).max(43200).default(60),
    maxLeadDays: z.number().int().min(1).max(365).default(60),
    cancelLeadMinutes: z.number().int().min(0).max(43200).default(60),
  })
  .strict();
export const gymPatchSchema = gymSchema
  .partial()
  .extend({ version: z.number().int().positive() })
  .strict();
export const hoursSchema = z
  .object({
    version: z.number().int().positive(),
    hours: z
      .array(window.extend({ weekday: z.number().int().min(0).max(6) }))
      .max(35),
  })
  .strict();
export const exceptionSchema = z
  .object({
    version: z.number().int().positive(),
    date,
    closed: z.boolean(),
    windows: z.array(window).max(5),
    reason: text(0, 300),
  })
  .strict();
export const bookingSchema = z
  .object({
    gymId: z.string().uuid(),
    date,
    start: z.string().max(5),
    duration: z.number().int().min(30).max(480),
    title: text(2, 120),
    notes: text(0, 1000).default(""),
    requestKey: z.string().uuid(),
  })
  .strict();
export const entryPatchSchema = bookingSchema
  .omit({ requestKey: true })
  .extend({ version: z.number().int().positive() })
  .strict();
export const blockSchema = bookingSchema
  .omit({ duration: true })
  .extend({ end: z.string().max(5) })
  .strict();
export const blockPatchSchema = blockSchema
  .omit({ requestKey: true })
  .extend({ version: z.number().int().positive() })
  .strict();
export const versionSchema = z
  .object({ version: z.number().int().positive() })
  .strict();
export const userPatchSchema = z
  .object({
    role: z.enum(["ADMIN", "USER"]),
    active: z.boolean(),
    version: z.number().int().positive(),
  })
  .strict();
