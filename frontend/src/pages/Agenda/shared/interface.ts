import type { SlotState } from "../../../types";

export interface ReservaFormValues {
  title: string;
  notes: string;
}

export const slotStyles: Record<SlotState, string> = {
  available: "border-[#dae6cd] bg-[#f8fbf3] text-[#506c3e] hover:border-[#8aa65d] hover:bg-[#e8f3d6]",
  occupied: "border-[#e0e4da] bg-[#e9ece5] text-[#96a08d] line-through disabled:opacity-100",
  blocked: "border-[#f1dacb] bg-[#fff3ec] text-[#bb917a] line-through disabled:opacity-100",
  unavailable: "border-[#e9ece1] bg-[#f7f8f3] text-[#bdc4b3] disabled:opacity-100",
};

export const legend: { state: SlotState; label: string; color: string }[] = [
  { state: "available", label: "Disponível", color: "border-[#dbe5cb] bg-[#f5f9ed]" },
  { state: "occupied", label: "Ocupado", color: "border-[#cfd6c8] bg-[#e3e7df]" },
  { state: "blocked", label: "Bloqueado", color: "border-[#d9a992] bg-[#f4dfd2]" },
  { state: "unavailable", label: "Indisponível", color: "border-[#e5e7de] bg-[#f7f7f4]" },
];
