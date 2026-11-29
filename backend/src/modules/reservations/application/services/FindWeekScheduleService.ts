import type { FindGymByIdService } from "@/modules/gyms/application/services/FindGymByIdService";
import type { FindOperatingWindowsService } from "@/modules/gyms/application/services/FindOperatingWindowsService";
import type { Window } from "@/modules/gyms/domain/utils/schedule";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import { type OccupiedSlot, toOccupiedSlot } from "@/modules/reservations/domain/utils/occupied";
import { addDays } from "@/shared/utils/time";

interface IDependencies {
  reservationRepository: IReservationRepository;
  findGymById: FindGymByIdService;
  findOperatingWindows: FindOperatingWindowsService;
}

interface IRequest {
  viewer: { id: string; personId: string };
  gymId: string;
  start: string;
}

interface IDaySchedule {
  date: string;
  hours: Window[];
  occupied: OccupiedSlot[];
}

export class FindWeekScheduleService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ viewer, gymId, start }: IRequest): Promise<{ days: IDaySchedule[] }> {
    const { reservationRepository, findGymById, findOperatingWindows } = this.deps;
    await findGymById.execute({ id: gymId });

    const dates = Array.from({ length: 7 }, (_, index) => addDays(start, index));
    const reservations = await reservationRepository.findConfirmedByGymBetween(gymId, dates[0], dates[6]);
    const windowsOn = await findOperatingWindows.executeRange({ gymId, from: dates[0], to: dates[6] });

    const days = dates.map((date) => ({
      date,
      hours: windowsOn(date),
      occupied: reservations
        .filter((reservation) => reservation.date === date)
        .map((reservation) => toOccupiedSlot(reservation, viewer)),
    }));

    return { days };
  }
}
