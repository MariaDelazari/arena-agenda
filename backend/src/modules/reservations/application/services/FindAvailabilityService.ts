import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { AppError } from "@/shared/errors/AppError";
import type { FindGymByIdService } from "@/modules/gyms/application/services/FindGymByIdService";
import type { FindOperatingWindowsService } from "@/modules/gyms/application/services/FindOperatingWindowsService";
import { FULL_DAY, type Window } from "@/modules/gyms/domain/utils/schedule";
import { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import { computeSlots, type Slot } from "@/modules/reservations/domain/utils/slots";
import type { FindReservationByIdService } from "./FindReservationByIdService";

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
  slots: Slot[];
}

export class FindAvailabilityService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ user, gymId, date, duration, excludeId, outsideHours = false }: IRequest): Promise<IResponse> {
    const { reservationRepository, findGymById, findOperatingWindows, findReservationById } = this.deps;
    const { gym } = await findGymById.execute({ id: gymId });

    if (!gym.durations.includes(duration)) throw new AppError("Escolha uma duração permitida.", 400);
    if (excludeId) await findReservationById.execute({ user, id: excludeId, kind: ReservationKind.BOOKING });

    if (outsideHours && !hasPermission(user, Permissions.AGENDAMENTOS_FORA_DO_HORARIO)) {
      throw new AppError("Você não tem permissão para reservar fora do horário de funcionamento.", 403);
    }

    const hours = outsideHours ? FULL_DAY : await findOperatingWindows.execute({ gymId, date });
    const occupied = (await reservationRepository.findConfirmedByGymAndDate(gymId, date)).filter((item) => item.id !== excludeId);

    const slots = computeSlots(date, duration, gym, hours, occupied, new Date());

    return { date, duration, hours, slots };
  }
}
