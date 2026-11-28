import type { BadgeTone } from "../../../components/Badge";
import type { ReservationKind, ReservationStatus, SlotState } from "../../../types";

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

export const slotStyles: Record<SlotState, string> = {
  available: "border-line bg-white text-ink hover:border-primary hover:bg-primary-soft",
  occupied: "border-transparent bg-info-soft text-info",
  blocked: "border-transparent bg-warning-soft text-warning",
  unavailable: "border-transparent bg-page text-muted/70",
};

export const slotLegend: { state: SlotState; label: string }[] = [
  { state: "available", label: "Livre" },
  { state: "occupied", label: "Reservado" },
  { state: "blocked", label: "Bloqueado" },
  { state: "unavailable", label: "Indisponível" },
];

export const slotPeriods = [
  { label: "Madrugada", from: 0, to: 360 },
  { label: "Manhã", from: 360, to: 720 },
  { label: "Tarde", from: 720, to: 1080 },
  { label: "Noite", from: 1080, to: 1440 },
];

export type Visao = "dia" | "semana" | "mes" | "lista";

export const visoes: { value: Visao; label: string }[] = [
  { value: "dia", label: "Dia" },
  { value: "semana", label: "Semana" },
  { value: "mes", label: "Mês" },
  { value: "lista", label: "Lista" },
];
