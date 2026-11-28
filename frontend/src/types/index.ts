export type Role = "ADMIN" | "USER";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  active: boolean;
}

export interface Gym {
  id: string;
  name: string;
  description: string;
  address: string;
  capacity: number | null;
  sports: string[];
  resources: string[];
  active: boolean;
  durations: number[];
  minLeadMinutes: number;
  maxLeadDays: number;
  cancelLeadMinutes: number;
}

export type GymPayload = Omit<Gym, "id">;

export interface Window {
  opens: number;
  closes: number;
}

export interface WeeklyHour extends Window {
  weekday: number;
}

export interface DateException {
  id: string;
  date: string;
  closed: boolean;
  opens: number | null;
  closes: number | null;
  reason: string;
}

export type DateExceptionPayload = Omit<DateException, "id">;

export interface GymSchedule {
  gym: Gym;
  hours: WeeklyHour[];
  exceptions: DateException[];
}

export type ReservationKind = "BOOKING" | "BLOCK";
export type ReservationStatus = "CONFIRMED" | "CANCELLED" | "COMPLETED";

export interface Reservation {
  id: string;
  kind: ReservationKind;
  gymId: string;
  gymName: string;
  userId: string;
  userName: string;
  date: string;
  starts: number;
  ends: number;
  startsAt: string;
  endsAt: string;
  status: ReservationStatus;
  title: string;
  notes: string;
  outsideHours: boolean;
}

export interface ReservationPayload {
  gymId: string;
  date: string;
  start: string;
  duration?: number;
  end?: string;
  title: string;
  notes: string;
  outsideHours?: boolean;
}

export interface ReservationFilters {
  search?: string;
  date?: string;
  gymId?: string;
  status?: ReservationStatus | "";
  mine?: boolean;
  page?: number;
}

export type SlotState = "available" | "occupied" | "blocked" | "unavailable";

export interface Availability {
  date: string;
  duration: number;
  hours: Window[];
  slots: { minute: number; state: SlotState; reason: string }[];
}

export interface HistoryEvent {
  action: string;
  actorName: string;
  createdAt: string;
}

export interface Dashboard {
  counts: { gyms: number; users: number; bookings: number; blocks: number };
  upcoming: Reservation[];
  recent: { action: string; entityType: string; createdAt: string; actorName: string }[];
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

export interface WeekDay {
  date: string;
  hours: Window[];
  occupied: { starts: number; ends: number; kind: ReservationKind; mine: boolean; title: string | null }[];
}
