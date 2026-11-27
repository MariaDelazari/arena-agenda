import type { EntityManager } from "typeorm";
import { AppError } from "../../../../shared/errors/AppError";
import { parseTime, toInstant } from "../../../../shared/utils/time";
import type { FindGymByIdService } from "../../../gyms/application/services/FindGymByIdService";
import type { FindOperatingWindowsService } from "../../../gyms/application/services/FindOperatingWindowsService";
import { overlaps, validateInterval } from "../../../gyms/domain/utils/schedule";
import { ReservationKind } from "../../domain/enums/ReservationKind";
import type { IReservationRepository } from "../../domain/repositories/IReservationRepository";
import { validateBooking } from "../../domain/utils/booking";
import type { IReservationIntervalDto, IReservationRequestDto } from "../dto/IReservationDto";

interface IDependencies {
  reservationRepository: IReservationRepository;
  findGymById: FindGymByIdService;
  findOperatingWindows: FindOperatingWindowsService;
}

interface IRequest {
  kind: ReservationKind;
  data: IReservationRequestDto;
  /** Na remarcação, a própria reserva não conta como conflito. */
  excludeId?: string;
}

/** Valida uma reserva ou bloqueio e calcula o intervalo a gravar. */
export class PrepareReservationService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ kind, data, excludeId }: IRequest, manager: EntityManager): Promise<IReservationIntervalDto> {
    const { reservationRepository, findGymById, findOperatingWindows } = this.deps;
    const { gym } = await findGymById.execute({ id: data.gymId }, manager);
    const starts = parseTime(data.start);
    const occupied = (await reservationRepository.findConfirmedByGymAndDate(gym.id, data.date, manager)).filter(
      (item) => item.id !== excludeId,
    );

    if (kind === ReservationKind.BOOKING) {
      const windows = await findOperatingWindows.execute({ gymId: gym.id, date: data.date }, manager);
      const { ends, startsAt, endsAt } = validateBooking(
        { date: data.date, starts, duration: data.duration! },
        gym,
        windows,
        occupied,
        new Date(),
      );
      return { starts, ends, startsAt, endsAt };
    }

    // Bloqueio: qualquer intervalo futuro da grade, sem sobrepor reservas ou outros bloqueios.
    if (!gym.active) throw new AppError("O ginásio está inativo.", 409);
    const ends = parseTime(data.end!, true);
    validateInterval(starts, ends);
    const startsAt = toInstant(data.date, starts);
    if (startsAt <= new Date()) throw new AppError("Escolha um bloqueio futuro.", 409);
    if (occupied.some((item) => overlaps({ starts, ends }, item))) {
      throw new AppError("O bloqueio conflita com uma reserva ou outro bloqueio. Cancele ou remarque antes.", 409);
    }
    return { starts, ends, startsAt, endsAt: toInstant(data.date, ends) };
  }
}
