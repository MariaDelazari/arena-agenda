export type CellState = "available" | "mine" | "occupied" | "blocked" | "unavailable" | "closed";

export const cellStyles: Record<CellState, string> = {
  available: "bg-white hover:bg-primary-soft",
  mine: "bg-primary text-white",
  occupied: "bg-info-soft text-info",
  blocked: "bg-warning-soft text-warning",
  unavailable: "bg-page",
  closed: "bg-[repeating-linear-gradient(45deg,var(--color-page),var(--color-page)_4px,var(--color-line-soft)_4px,var(--color-line-soft)_8px)]",
};

export const cellLabels: Record<CellState, string> = {
  available: "Livre",
  mine: "Sua reserva",
  occupied: "Reservado",
  blocked: "Bloqueado",
  unavailable: "Indisponível",
  closed: "Fechado",
};

export const blockStyles: Partial<Record<CellState, string>> = {
  mine: "bg-primary text-white",
  occupied: "border-l-4 border-info bg-info-soft text-info",
  blocked: "border-l-4 border-warning bg-warning-soft text-warning",
};
