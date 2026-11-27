import z from "zod";
import { isValidDate } from "../../../../shared/utils/time";

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const minute = z
  .number()
  .int()
  .min(0)
  .max(1440)
  .refine((value) => value % 30 === 0, "Use horários de 30 em 30 minutos.");
const unique = <T>(values: T[]) => [...new Set(values)];

const gymShape = {
  name: text(2, 120),
  description: text(0, 2000),
  address: text(3, 300),
  capacity: z.number().int().positive().max(100000).nullable(),
  sports: z.array(text(1, 50)).max(20).transform(unique),
  resources: z.array(text(1, 80)).max(30).transform(unique),
  active: z.boolean(),
  durations: z
    .array(z.number().int().min(30).max(480).refine((value) => value % 30 === 0, "Use múltiplos de 30 minutos."))
    .min(1)
    .max(16)
    .transform((values) => unique(values).sort((a, b) => a - b)),
  minLeadMinutes: z.number().int().min(0).max(43200),
  maxLeadDays: z.number().int().min(1).max(365),
  cancelLeadMinutes: z.number().int().min(0).max(43200),
};

export const criarGinasioBodySchema = z
  .object({
    ...gymShape,
    description: gymShape.description.default(""),
    capacity: gymShape.capacity.default(null),
    sports: gymShape.sports.default([]),
    resources: gymShape.resources.default([]),
    active: gymShape.active.default(true),
    durations: gymShape.durations.default([30, 60, 90, 120]),
    minLeadMinutes: gymShape.minLeadMinutes.default(1440),
    maxLeadDays: gymShape.maxLeadDays.default(60),
    cancelLeadMinutes: gymShape.cancelLeadMinutes.default(60),
  })
  .strict();

export const editarGinasioBodySchema = z.object(gymShape).partial().strict();

export const listarGinasiosQuerySchema = z.object({
  search: z.string().max(120).default(""),
  active: z.enum(["true", "false"]).optional().transform((value) => (value === undefined ? undefined : value === "true")),
});

export const horariosBodySchema = z
  .object({
    hours: z.array(z.object({ weekday: z.number().int().min(0).max(6), opens: minute, closes: minute }).strict()).max(35),
  })
  .strict();

export const excecaoBodySchema = z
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

export const excecaoParamsSchema = z.object({ id: z.uuid(), exceptionId: z.uuid() });
