import { z } from "zod";
import { isTimezone, isValidDate } from "../../shared/domain/time";

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const minute = z
  .number()
  .int()
  .min(0)
  .max(1440)
  .refine((value) => value % 30 === 0, "Use horários de 30 em 30 minutos.");
const unique = <T>(values: T[]) => [...new Set(values)];

export const gymSchema = z
  .object({
    name: text(2, 120),
    description: text(0, 2000).default(""),
    address: text(3, 300),
    capacity: z.number().int().positive().max(100000).nullable().default(null),
    sports: z.array(text(1, 50)).max(20).default([]).transform(unique),
    resources: z.array(text(1, 80)).max(30).default([]).transform(unique),
    timezone: z.string().refine(isTimezone, "Fuso IANA inválido.").default("America/Sao_Paulo"),
    active: z.boolean().default(true),
    durations: z
      .array(z.number().int().min(30).max(480).refine((value) => value % 30 === 0, "Use múltiplos de 30 minutos."))
      .min(1)
      .max(16)
      .default([30, 60, 90, 120])
      .transform((values) => unique(values).sort((a, b) => a - b)),
    minLeadMinutes: z.number().int().min(0).max(43200).default(1440),
    maxLeadDays: z.number().int().min(1).max(365).default(60),
    cancelLeadMinutes: z.number().int().min(0).max(43200).default(60),
  })
  .strict();

export type GymData = z.infer<typeof gymSchema>;

export const listQuerySchema = z.object({
  q: z.string().max(120).default(""),
  active: z.enum(["", "true", "false"]).default(""),
});

export const hoursSchema = z
  .object({
    hours: z.array(z.object({ weekday: z.number().int().min(0).max(6), opens: minute, closes: minute }).strict()).max(35),
  })
  .strict();

export const exceptionSchema = z
  .object({
    date: z.string().refine(isValidDate, "Data inválida."),
    closed: z.boolean(),
    opens: minute.nullable().default(null),
    closes: minute.nullable().default(null),
    reason: text(0, 300).default(""),
  })
  .strict()
  .refine(
    (data) => (data.closed ? data.opens === null && data.closes === null : data.opens !== null && data.closes !== null),
    "Informe o período de abertura, ou marque a data como fechada.",
  );
