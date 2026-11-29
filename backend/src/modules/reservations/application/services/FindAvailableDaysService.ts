import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { AppError } from "@/shared/errors/AppError";
import type { FindGymByIdService } from "@/modules/gyms/application/services/FindGymByIdService";
import type { FindOperatingWindowsService } from "@/modules/gyms/application/services/FindOperatingWindowsService";
import { FULL_DAY } from "@/modules/gyms/domain/utils/schedule";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import { computeSlots } from "@/modules/reservations/domain/utils/slots";
import { addDays } from "@/shared/utils/time";

const MAX_DAYS = 31;

interface IDependencies {
  reservationRepository: IReservationRepository;
  findGymById: FindGymByIdService;
  findOperatingWindows: FindOperatingWindowsService;
}

interface IRequest {
  user: Express.Request["user"];
  gymId: string;
  from: string;
  days: number;
  duration: number;
  excludeId?: string;
  outsideHours?: boolean;
}

export class FindAvailableDaysService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ user, gymId, from, days, duration, excludeId, outsideHours = false }: IRequest) {
    const { reservationRepository, findGymById, findOperatingWindows } = this.deps;
    if (days < 1 || days > MAX_DAYS) throw new AppError(`Consulte de 1 a ${MAX_DAYS} dias.`, 400);
    if (outsideHours && !hasPermission(user, Permissions.AGENDAMENTOS_FORA_DO_HORARIO)) {
      throw new AppError("Você não tem permissão para reservar fora do horário de funcionamento.", 403);
    }

    const { gym } = await findGymById.execute({ id: gymId });
    if (!gym.durations.includes(duration)) throw new AppError("Escolha uma duração permitida.", 400);

    const to = addDays(from, days - 1);
    const windowsOn = await findOperatingWindows.executeRange({ gymId, from, to });
    const reservations = (await reservationRepository.findConfirmedByGymBetween(gymId, from, to)).filter((item) => item.id !== excludeId);
    const now = new Date();

    return {
      days: Array.from({ length: days }, (_, index) => {
        const date = addDays(from, index);
        const hours = outsideHours ? FULL_DAY : windowsOn(date);
        const occupied = reservations.filter((reservation) => reservation.date === date);
        const free = computeSlots(date, duration, gym, hours, occupied, now).filter((slot) => slot.state === "available").length;
        return { date, open: hours.length > 0, free };
      }),
    };
  }
}
