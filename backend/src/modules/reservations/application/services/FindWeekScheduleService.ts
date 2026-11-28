import type { FindGymByIdService } from "@/modules/gyms/application/services/FindGymByIdService";
import type { FindOperatingWindowsService } from "@/modules/gyms/application/services/FindOperatingWindowsService";
import type { Window } from "@/modules/gyms/domain/utils/schedule";
import { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import { addDays } from "@/shared/utils/time";

interface IDependencies {
  reservationRepository: IReservationRepository;
  findGymById: FindGymByIdService;
  findOperatingWindows: FindOperatingWindowsService;
}

interface IRequest {
  userId: string;
  gymId: string;
  start: string;
}

interface IDaySchedule {
  date: string;
  hours: Window[];
  occupied: { starts: number; ends: number; kind: ReservationKind; mine: boolean; title: string | null }[];
}

export class FindWeekScheduleService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ userId, gymId, start }: IRequest): Promise<{ days: IDaySchedule[] }> {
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
        .map(({ starts, ends, kind, title, userId: owner }) => {
          const mine = owner === userId;
          return { starts, ends, kind, mine, title: mine || kind === ReservationKind.BLOCK ? title : null };
        }),
    }));

    return { days };
  }
}
