import type { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";

export interface DashboardPeriod {
  today: string;
  weekEnd: string;
  previousStart: string;
  previousEnd: string;
  noticesEnd: string;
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

export interface BookingsPerDay {
  date: string;
  count: number;
}

export interface ActiveGym {
  id: string;
  name: string;
}

export interface BookedMinutes {
  gymId: string;
  minutes: number;
}

export interface GymOccupancy {
  gymId: string;
  name: string;
  bookedMinutes: number;
  openMinutes: number;
}

export interface UpcomingException {
  date: string;
  gymName: string;
  closed: boolean;
  opens: number | null;
  closes: number | null;
  reason: string;
}

export interface UpcomingBlock {
  date: string;
  gymName: string;
  starts: number;
  ends: number;
  title: string;
}

export type DashboardNotice =
  | ({ type: "EXCEPTION" } & UpcomingException)
  | ({ type: "BLOCK" } & UpcomingBlock)
  | { type: "NO_HOURS"; gymName: string }
  | { type: "PENDING_CLIENTS"; count: number };

export interface Dashboard {
  period: DashboardPeriod;
  metrics: { todayBookings: number; weekBookings: number; occupancyRate: number | null; activeUsers: number };
  today: DayReservation[];
  week: { days: BookingsPerDay[]; total: number; previousTotal: number };
  occupancy: GymOccupancy[];
  notices: DashboardNotice[];
}
