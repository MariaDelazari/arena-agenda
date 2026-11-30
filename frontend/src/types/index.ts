import type { Permissao } from "../constants/permissions";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  permissions: Permissao[];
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
  clientId: string | null;
  createdByName: string;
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
  clientId?: string | null;
}

export interface ReservationFilters {
  search?: string;
  date?: string;
  gymId?: string;
  status?: ReservationStatus | "";
  mine?: boolean;
  page?: number;
  limit?: number;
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

export interface DayReservation {
  id: string;
  kind: ReservationKind;
  starts: number;
  ends: number;
  title: string;
  gymName: string;
  userName: string;
  outsideHours: boolean;
}

export type DashboardNotice =
  | { type: "EXCEPTION"; date: string; gymName: string; closed: boolean; opens: number | null; closes: number | null; reason: string }
  | { type: "BLOCK"; date: string; gymName: string; starts: number; ends: number; title: string }
  | { type: "NO_HOURS"; gymName: string }
  | { type: "PENDING_CLIENTS"; count: number };

export interface Dashboard {
  period: { today: string; weekEnd: string };
  metrics: { todayBookings: number; weekBookings: number; occupancyRate: number | null; activeUsers: number };
  today: DayReservation[];
  week: { days: { date: string; count: number }[]; total: number; previousTotal: number };
  occupancy: { gymId: string; name: string; bookedMinutes: number; openMinutes: number }[];
  notices: DashboardNotice[];
}

export interface RequestLog {
  id: string;
  requestId: string;
  user: { id: string | null; name: string | null; email: string | null } | null;
  method: string;
  route: string;
  module: string;
  action: string;
  statusCode: number;
  success: boolean;
  durationMs: number;
  ip: string | null;
  userAgent: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export interface RequestLogSummary {
  total: number;
  successes: number;
  failures: number;
  today: number;
  distinctUsers: number;
}

export interface RequestLogFilters {
  page: number;
  search: string;
  module: string;
  method: string;
  success: "" | "true" | "false";
  dateFrom: string;
  dateTo: string;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

export type OccupiedSlot = { starts: number; ends: number; kind: ReservationKind; mine: boolean; title: string | null };

export interface GymDay {
  gymId: string;
  name: string;
  minLeadMinutes: number;
  maxLeadDays: number;
  hours: Window[];
  occupied: OccupiedSlot[];
}

export interface AvailableDay {
  date: string;
  open: boolean;
  free: number;
}

export interface DaySummary {
  date: string;
  bookings: number;
  blocks: number;
  bookedMinutes: number;
}

export interface WeekDay {
  date: string;
  hours: Window[];
  occupied: OccupiedSlot[];
}

export type PersonKind = "FISICA" | "JURIDICA";

export interface Person {
  id: string;
  kind: PersonKind;
  name: string;
  tradeName: string;
  document: string | null;
  email: string;
  phone: string;
  notes: string;
}

export type PersonPayload = Omit<Person, "id" | "document"> & { document: string };

export interface Login {
  email: string;
  active: boolean;
}

export interface Employee {
  id: string;
  person: Person;
  permissionGroup: { id: string; name: string };
  hiredOn: string | null;
  active: boolean;
  login: Login | null;
}

export type ClientStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Client {
  id: string;
  person: Person;
  team: string;
  status: ClientStatus;
  active: boolean;
  login: Login | null;
}

export interface Sponsor {
  id: string;
  person: Person;
  contribution: string;
  active: boolean;
}

export interface PermissionGroup {
  id: string;
  name: string;
  description: string;
  active: boolean;
  permissions: Permissao[];
  employees?: number;
}

export interface PermissionCatalogGroup {
  key: string;
  name: string;
  permissions: { key: Permissao; name: string }[];
}

export interface PeopleFilters {
  search?: string;
  active?: boolean;
  page?: number;
}

export type PersonRole = "employee" | "client" | "sponsor";

export interface PersonWithRoles extends Person {
  employeeId: string | null;
  clientId: string | null;
  sponsorId: string | null;
  loginEmail: string | null;
}
