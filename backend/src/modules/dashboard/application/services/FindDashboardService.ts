import type { FindOperatingWindowsService } from "@/modules/gyms/application/services/FindOperatingWindowsService";
import { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import type { Dashboard, DashboardNotice, GymOccupancy } from "../../domain/models/Dashboard";
import type { IDashboardRepository } from "../../domain/repositories/IDashboardRepository";
import { calculatePeriod, fillDays, listDates } from "../../domain/utils/period";

const NOTICE_LIMIT = 6;

interface IDependencies {
  dashboardRepository: IDashboardRepository;
  findOperatingWindows: FindOperatingWindowsService;
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export class FindDashboardService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ now = new Date() }: { now?: Date } = {}): Promise<Dashboard> {
    const { dashboardRepository: repo } = this.deps;
    const period = calculatePeriod(now);

    const [today, weekCounts, previousCounts, booked, gyms, withoutHours, exceptions, blocks, activeUsers, pendingClients] = await Promise.all([
      repo.listReservationsOfDay(period.today),
      repo.countBookingsPerDay(period.today, period.weekEnd),
      repo.countBookingsPerDay(period.previousStart, period.previousEnd),
      repo.sumBookedMinutesByGym(period.today, period.weekEnd),
      repo.listActiveGyms(),
      repo.listActiveGymsWithoutHours(),
      repo.listUpcomingExceptions(period.today, period.noticesEnd),
      repo.listUpcomingBlocks(period.today, period.weekEnd),
      repo.countActiveUsers(),
      repo.countPendingClients(),
    ]);

    const occupancy = await this.calculateOccupancy(gyms, booked, period.today, period.weekEnd);
    const openMinutes = sum(occupancy.map((gym) => gym.openMinutes));
    const days = fillDays(period.today, period.weekEnd, weekCounts);

    const notices: DashboardNotice[] = [
      ...(pendingClients ? [{ type: "PENDING_CLIENTS" as const, count: pendingClients }] : []),
      ...withoutHours.map((gymName) => ({ type: "NO_HOURS" as const, gymName })),
      ...exceptions.map((exception) => ({ type: "EXCEPTION" as const, ...exception })),
      ...blocks.map((block) => ({ type: "BLOCK" as const, ...block })),
    ];

    return {
      period,
      metrics: {
        todayBookings: today.filter((reservation) => reservation.kind === ReservationKind.BOOKING).length,
        weekBookings: sum(days.map((day) => day.count)),
        occupancyRate: openMinutes ? sum(occupancy.map((gym) => gym.bookedMinutes)) / openMinutes : null,
        activeUsers,
      },
      today,
      week: { days, total: sum(days.map((day) => day.count)), previousTotal: sum(previousCounts.map((day) => day.count)) },
      occupancy,
      notices: notices.slice(0, NOTICE_LIMIT),
    };
  }

  private async calculateOccupancy(
    gyms: { id: string; name: string }[],
    booked: { gymId: string; minutes: number }[],
    start: string,
    end: string,
  ): Promise<GymOccupancy[]> {
    const dates = listDates(start, end);
    const bookedByGym = new Map(booked.map((item) => [item.gymId, item.minutes]));

    const occupancy = await Promise.all(
      gyms.map(async (gym) => {
        const windowsOn = await this.deps.findOperatingWindows.executeRange({ gymId: gym.id, from: start, to: end });
        const openMinutes = sum(dates.flatMap((date) => windowsOn(date).map((window) => window.closes - window.opens)));
        return { gymId: gym.id, name: gym.name, bookedMinutes: bookedByGym.get(gym.id) ?? 0, openMinutes };
      }),
    );

    return occupancy.sort((a, b) => b.bookedMinutes / (b.openMinutes || 1) - a.bookedMinutes / (a.openMinutes || 1));
  }
}
