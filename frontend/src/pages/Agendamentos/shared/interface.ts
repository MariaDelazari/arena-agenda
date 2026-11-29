import type { BadgeTone } from "../../../components/Badge";
import type { ReservationKind, ReservationStatus } from "../../../types";

export interface ReservationListFilters {
  search: string;
  date: string;
  gymId: string;
  status: ReservationStatus | "";
  mine: boolean;
}

export const initialFilters: ReservationListFilters = { search: "", date: "", gymId: "", status: "", mine: false };

export const statusTone: Record<ReservationStatus, BadgeTone> = {
  CONFIRMED: "success",
  CANCELLED: "muted",
  COMPLETED: "info",
};

export const statusLabels: Record<ReservationKind, Record<ReservationStatus, string>> = {
  BOOKING: { CONFIRMED: "Confirmada", CANCELLED: "Cancelada", COMPLETED: "Concluída" },
  BLOCK: { CONFIRMED: "Ativo", CANCELLED: "Liberado", COMPLETED: "Encerrado" },
};

export const historyActionLabel: Record<string, string> = {
  CREATED: "Criado",
  UPDATED: "Remarcado",
  CANCELLED: "Cancelado",
};

export interface ReservaFormValues {
  title: string;
  notes: string;
}

export type Visao = "dia" | "semana" | "mes" | "lista";

export const visoes: { value: Visao; label: string }[] = [
  { value: "dia", label: "Dia" },
  { value: "semana", label: "Semana" },
  { value: "mes", label: "Mês" },
  { value: "lista", label: "Lista" },
];
