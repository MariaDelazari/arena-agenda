import { AppError } from "@/shared/errors/AppError";
import type { Window } from "@/modules/gyms/domain/utils/schedule";
import { type BookingPolicy, type OccupiedInterval, validateBooking } from "./booking";

export type SlotState = "available" | "occupied" | "blocked" | "unavailable";

export interface Slot {
  minute: number;
  state: SlotState;
  reason: string;
}

const SLOTS_PER_DAY = 48;

export function computeSlots(date: string, duration: number, policy: BookingPolicy, hours: Window[], occupied: OccupiedInterval[], now: Date): Slot[] {
  return Array.from({ length: SLOTS_PER_DAY }, (_, index) => {
    const minute = index * 30;
    try {
      validateBooking({ date, starts: minute, duration }, policy, hours, occupied, now);
      return { minute, state: "available" as const, reason: "Disponível" };
    } catch (error) {
      if (!(error instanceof AppError)) throw error;
      const state: SlotState = error.code === "BLOCKED" ? "blocked" : error.code === "SLOT_CONFLICT" ? "occupied" : "unavailable";
      return { minute, state, reason: error.message };
    }
  });
}
