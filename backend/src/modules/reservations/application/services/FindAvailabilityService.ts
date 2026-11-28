import { AppError } from "@/shared/errors/AppError";
import type { FindGymByIdService } from "@/modules/gyms/application/services/FindGymByIdService";
import type { FindOperatingWindowsService } from "@/modules/gyms/application/services/FindOperatingWindowsService";
import { FULL_DAY, type Window } from "@/modules/gyms/domain/utils/schedule";
import { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import { Role } from "@/modules/users/domain/enums/Role";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import { validateBooking } from "@/modules/reservations/domain/utils/booking";
import type { FindReservationByIdService } from "./FindReservationByIdService";

export type SlotState = "available" | "occupied" | "blocked" | "unavailable";

interface IDependencies {
  reservationRepository: IReservationRepository;
  findGymById: FindGymByIdService;
  findOperatingWindows: FindOperatingWindowsService;
  findReservationById: FindReservationByIdService;
}

interface IRequest {
  user: Express.Request["user"];
  gymId: string;
  date: string;
  duration: number;
  excludeId?: string;
  outsideHours?: boolean;
}

interface IResponse {
  date: string;
  duration: number;
  hours: Window[];
  slots: { minute: number; state: SlotState; reason: string }[];
}

export class FindAvailabilityService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ user, gymId, date, duration, excludeId, outsideHours = false }: IRequest): Promise<IResponse> {
    const { reservationRepository, findGymById, findOperatingWindows, findReservationById } = this.deps;
    const { gym } = await findGymById.execute({ id: gymId });

    if (!gym.durations.includes(duration)) throw new AppError("Escolha uma duração permitida.", 400);
    if (excludeId) await findReservationById.execute({ user, id: excludeId, kind: ReservationKind.BOOKING });

    if (outsideHours && user.role !== Role.ADMIN) {
      throw new AppError("Somente a administração pode reservar fora do horário de funcionamento.", 403);
    }

    const hours = outsideHours ? FULL_DAY : await findOperatingWindows.execute({ gymId, date });
    const occupied = (await reservationRepository.findConfirmedByGymAndDate(gymId, date)).filter((item) => item.id !== excludeId);
    const now = new Date();

    const slots = Array.from({ length: 48 }, (_, index) => {
      const minute = index * 30;
      try {
        validateBooking({ date, starts: minute, duration }, gym, hours, occupied, now);
        return { minute, state: "available" as SlotState, reason: "Disponível" };
      } catch (error) {
        if (!(error instanceof AppError)) throw error;
        const state: SlotState = error.code === "BLOCKED" ? "blocked" : error.code === "SLOT_CONFLICT" ? "occupied" : "unavailable";
        return { minute, state, reason: error.message };
      }
    });

    return { date, duration, hours, slots };
  }
}
