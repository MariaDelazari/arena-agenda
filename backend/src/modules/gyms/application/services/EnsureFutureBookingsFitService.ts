import type { EntityManager } from "typeorm";
import { AppError } from "@/shared/errors/AppError";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import type { Gym } from "@/modules/gyms/domain/models/Gym";
import type { FindOperatingWindowsService } from "./FindOperatingWindowsService";

export class EnsureFutureBookingsFitService {
  constructor(
    private readonly reservationRepository: IReservationRepository,
    private readonly findOperatingWindows: FindOperatingWindowsService,
  ) {}

  async execute({ gym }: { gym: Gym }, manager: EntityManager): Promise<void> {
    const bookings = await this.reservationRepository.findFutureBookingsByGym(gym.id, manager);
    if (!bookings.length) return;

    const dates = bookings.map((booking) => booking.date).sort();
    const windowsOn = await this.findOperatingWindows.executeRange({ gymId: gym.id, from: dates[0], to: dates[dates.length - 1] }, manager);

    for (const booking of bookings) {
      const windows = windowsOn(booking.date);
      const fits =
        gym.active &&
        gym.durations.includes(booking.ends - booking.starts) &&
        (booking.outsideHours || windows.some((window) => booking.starts >= window.opens && booking.ends <= window.closes));

      if (!fits) {
        throw new AppError("A alteração invalidaria reservas futuras. Cancele ou remarque essas reservas antes.", 409);
      }
    }
  }
}
