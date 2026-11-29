import type { ActiveGym, BookedMinutes, BookingsPerDay, DayReservation, UpcomingBlock, UpcomingException } from "../models/Dashboard";

export interface IDashboardRepository {
  listReservationsOfDay(date: string): Promise<DayReservation[]>;
  countBookingsPerDay(start: string, end: string): Promise<BookingsPerDay[]>;
  sumBookedMinutesByGym(start: string, end: string): Promise<BookedMinutes[]>;
  listActiveGyms(): Promise<ActiveGym[]>;
  listActiveGymsWithoutHours(): Promise<string[]>;
  listUpcomingExceptions(start: string, end: string): Promise<UpcomingException[]>;
  listUpcomingBlocks(start: string, end: string): Promise<UpcomingBlock[]>;
  countActiveUsers(): Promise<number>;
  countPendingClients(): Promise<number>;
}
