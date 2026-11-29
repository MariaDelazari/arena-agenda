import type {
  Availability,
  AvailableDay,
  DaySummary,
  GymDay,
  HistoryEvent,
  Paginated,
  Reservation,
  ReservationFilters,
  ReservationKind,
  ReservationPayload,
  WeekDay,
} from "../types";
import { api } from "./api";

const basePath = (kind: ReservationKind) => (kind === "BOOKING" ? "/bookings" : "/blocks");

export async function findReservations(kind: ReservationKind, filters: ReservationFilters = {}): Promise<Paginated<Reservation>> {
  const params = {
    search: filters.search?.trim() || undefined,
    date: filters.date || undefined,
    gymId: filters.gymId || undefined,
    status: filters.status || undefined,
    mine: filters.mine || undefined,
    page: filters.page,
    limit: filters.limit,
  };
  const { data } = await api.get<Paginated<Reservation>>(basePath(kind), { params });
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

export async function findAvailability(params: { gymId: string; date: string; duration: number; excludeId?: string; outsideHours?: boolean }): Promise<Availability> {
  const { data } = await api.get<Availability>("/bookings/availability", { params });
  return data;
}

export async function findWeekSchedule(gymId: string, start: string): Promise<WeekDay[]> {
  const { data } = await api.get<{ days: WeekDay[] }>("/bookings/week", { params: { gymId, start } });
  return data.days;
}

export async function findDaySchedule(date: string): Promise<GymDay[]> {
  const { data } = await api.get<{ gyms: GymDay[] }>("/bookings/day", { params: { date } });
  return data.gyms;
}

export async function findCalendar(params: { from: string; to: string; gymId?: string }): Promise<DaySummary[]> {
  const { data } = await api.get<{ days: DaySummary[] }>("/bookings/calendar", { params });
  return data.days;
}

export async function findAvailableDays(params: {
  gymId: string;
  from: string;
  days: number;
  duration: number;
  excludeId?: string;
  outsideHours?: boolean;
}): Promise<AvailableDay[]> {
  const { data } = await api.get<{ days: AvailableDay[] }>("/bookings/availability/days", { params });
  return data.days;
}
