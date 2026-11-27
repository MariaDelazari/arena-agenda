import type { EntityManager } from "typeorm";
import { AppError } from "../../../../shared/errors/AppError";
import type { IReservationRepository } from "../../../reservations/domain/repositories/IReservationRepository";
import type { Gym } from "../../domain/models/Gym";
import type { FindOperatingWindowsService } from "./FindOperatingWindowsService";

/**
 * Impede alterações no ginásio que invalidariam reservas futuras confirmadas.
 * Roda dentro da transação da alteração: se falhar, nada é gravado.
 */
export class EnsureFutureBookingsFitService {
  constructor(
    private readonly reservationRepository: IReservationRepository,
    private readonly findOperatingWindows: FindOperatingWindowsService,
  ) {}

  async execute({ gym }: { gym: Gym }, manager: EntityManager): Promise<void> {
    const bookings = await this.reservationRepository.findFutureBookingsByGym(gym.id, manager);

    for (const booking of bookings) {
      const windows = await this.findOperatingWindows.execute({ gymId: gym.id, date: booking.date }, manager);
      const fits =
        gym.active &&
        gym.durations.includes(booking.ends - booking.starts) &&
        windows.some((window) => booking.starts >= window.opens && booking.ends <= window.closes);

      if (!fits) {
        throw new AppError("A alteração invalidaria reservas futuras. Cancele ou remarque essas reservas antes.", 409);
      }
    }
  }
}
