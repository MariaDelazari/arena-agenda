import type { FindGymsService } from "@/modules/gyms/application/services/FindGymsService";
import type { FindOperatingWindowsService } from "@/modules/gyms/application/services/FindOperatingWindowsService";
import type { Window } from "@/modules/gyms/domain/utils/schedule";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import { type OccupiedSlot, toOccupiedSlot } from "@/modules/reservations/domain/utils/occupied";
import { Role } from "@/modules/users/domain/enums/Role";

interface IDependencies {
  reservationRepository: IReservationRepository;
  findGyms: FindGymsService;
  findOperatingWindows: FindOperatingWindowsService;
}

interface IRequest {
  userId: string;
  date: string;
}

interface IGymDay {
  gymId: string;
  name: string;
  minLeadMinutes: number;
  maxLeadDays: number;
  hours: Window[];
  occupied: OccupiedSlot[];
}

export class FindDayScheduleService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ userId, date }: IRequest): Promise<{ date: string; gyms: IGymDay[] }> {
    const { reservationRepository, findGyms, findOperatingWindows } = this.deps;
    const [{ gyms }, reservations] = await Promise.all([
      findGyms.execute({ role: Role.USER, search: "" }),
      reservationRepository.findConfirmedByDate(date),
    ]);

    const days = await Promise.all(
      gyms.map(async (gym) => ({
        gymId: gym.id,
        name: gym.name,
        minLeadMinutes: gym.minLeadMinutes,
        maxLeadDays: gym.maxLeadDays,
        hours: await findOperatingWindows.execute({ gymId: gym.id, date }),
        occupied: reservations.filter((reservation) => reservation.gymId === gym.id).map((reservation) => toOccupiedSlot(reservation, userId)),
      })),
    );

    return { date, gyms: days };
  }
}
