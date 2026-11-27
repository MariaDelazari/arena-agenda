import { AppError } from "../../../../shared/errors/AppError";
import type { FindGymByIdService } from "../../../gyms/application/services/FindGymByIdService";
import type { FindOperatingWindowsService } from "../../../gyms/application/services/FindOperatingWindowsService";
import type { Window } from "../../../gyms/domain/utils/schedule";
import { ReservationKind } from "../../domain/enums/ReservationKind";
import type { IReservationRepository } from "../../domain/repositories/IReservationRepository";
import { validateBooking } from "../../domain/utils/booking";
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
  /** Na remarcação, a própria reserva aparece como livre. */
  excludeId?: string;
}

interface IResponse {
  date: string;
  duration: number;
  hours: Window[];
  slots: { minute: number; state: SlotState; reason: string }[];
}

/** Situação de cada início possível (grade de 30 minutos), aplicando as mesmas regras da reserva. */
export class FindAvailabilityService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ user, gymId, date, duration, excludeId }: IRequest): Promise<IResponse> {
    const { reservationRepository, findGymById, findOperatingWindows, findReservationById } = this.deps;
    const { gym } = await findGymById.execute({ id: gymId });

    if (!gym.durations.includes(duration)) throw new AppError("Escolha uma duração permitida.", 400);
    if (excludeId) await findReservationById.execute({ user, id: excludeId, kind: ReservationKind.BOOKING });

    const hours = await findOperatingWindows.execute({ gymId, date });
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
