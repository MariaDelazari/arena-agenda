import type { Availability, HistoryEvent, Reservation, ReservationFilters, ReservationKind, ReservationPayload } from "../types";
import { api } from "./api";

const basePath = (kind: ReservationKind) => (kind === "BOOKING" ? "/bookings" : "/blocks");

export async function findReservations(kind: ReservationKind, filters: ReservationFilters = {}): Promise<Reservation[]> {
  const params = {
    search: filters.search?.trim() || undefined,
    date: filters.date || undefined,
    gymId: filters.gymId || undefined,
    status: filters.status || undefined,
    mine: filters.mine || undefined,
  };
  const { data } = await api.get<Reservation[]>(basePath(kind), { params });
  return data;
}

export async function findReservationById(kind: ReservationKind, id: string): Promise<Reservation> {
  const { data } = await api.get<Reservation>(`${basePath(kind)}/${id}`);
  return data;
}

export async function createReservation(kind: ReservationKind, payload: ReservationPayload): Promise<Reservation> {
  const { data } = await api.post<Reservation>(basePath(kind), payload);
  return data;
}

export async function updateReservation(kind: ReservationKind, id: string, payload: ReservationPayload): Promise<Reservation> {
  const { data } = await api.put<Reservation>(`${basePath(kind)}/${id}`, payload);
  return data;
}

export async function cancelReservation(kind: ReservationKind, id: string): Promise<Reservation> {
  const { data } = await api.patch<Reservation>(`${basePath(kind)}/${id}/cancel`);
  return data;
}

export async function findReservationHistory(kind: ReservationKind, id: string): Promise<HistoryEvent[]> {
  const { data } = await api.get<HistoryEvent[]>(`${basePath(kind)}/${id}/history`);
  return data;
}

export async function findAvailability(params: { gymId: string; date: string; duration: number; excludeId?: string }): Promise<Availability> {
  const { data } = await api.get<Availability>("/bookings/availability", { params });
  return data;
}
