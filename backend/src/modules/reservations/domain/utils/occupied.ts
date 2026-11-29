import { ReservationKind } from "../enums/ReservationKind";
import type { Reservation } from "../models/Reservation";

export interface OccupiedSlot {
  starts: number;
  ends: number;
  kind: ReservationKind;
  mine: boolean;
  title: string | null;
}

export function toOccupiedSlot({ starts, ends, kind, title, userId, client }: Reservation, viewer: { id: string; personId: string }): OccupiedSlot {
  const mine = userId === viewer.id || client?.personId === viewer.personId;
  return { starts, ends, kind, mine, title: mine || kind === ReservationKind.BLOCK ? title : null };
}
