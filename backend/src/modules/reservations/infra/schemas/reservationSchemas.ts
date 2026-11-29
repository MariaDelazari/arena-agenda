import z from "zod";
import { paginationQuerySchema } from "@/shared/infra/http/schemas/paginationQuerySchema";
import { isValidDate } from "@/shared/utils/time";
import { ReservationStatus } from "@/modules/reservations/domain/enums/ReservationStatus";

const date = z.string().refine(isValidDate, "Data inválida.");
const time = z.string().regex(/^\d{2}:\d{2}$/, "Use o formato HH:MM.");
const base = {
  gymId: z.uuid(),
  date,
  start: time,
  title: z.string().trim().min(2).max(120),
  notes: z.string().trim().max(1000).default(""),
};

export const reservaBodySchema = z.object({ ...base, duration: z.number().int().min(30).max(480), outsideHours: z.boolean().default(false), clientId: z.uuid().nullable().optional() }).strict();
export const bloqueioBodySchema = z.object({ ...base, end: time }).strict();

export const listarReservasQuerySchema = z.object({
  ...paginationQuerySchema,
  search: z.string().max(120).optional(),
  date: date.optional(),
  gymId: z.uuid().optional(),
  status: z.enum(ReservationStatus).optional(),
  mine: z.enum(["true", "false"]).default("false").transform((value) => value === "true"),
});

export const semanaQuerySchema = z.object({ gymId: z.uuid(), start: date });

export const diasDisponiveisQuerySchema = z.object({
  gymId: z.uuid(),
  from: date,
  days: z.coerce.number().int(),
  duration: z.coerce.number().int(),
  excludeId: z.uuid().optional(),
  outsideHours: z.enum(["true", "false"]).default("false").transform((value) => value === "true"),
});

export const diaQuerySchema = z.object({ date });

export const calendarioQuerySchema = z.object({ from: date, to: date, gymId: z.uuid().optional() });

export const disponibilidadeQuerySchema = z.object({
  gymId: z.uuid(),
  date,
  duration: z.coerce.number().int(),
  excludeId: z.uuid().optional(),
  outsideHours: z.enum(["true", "false"]).default("false").transform((value) => value === "true"),
});
