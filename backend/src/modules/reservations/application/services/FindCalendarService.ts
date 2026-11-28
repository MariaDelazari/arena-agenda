import { AppError } from "@/shared/errors/AppError";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import type { IDaySummaryDto } from "../dto/IReservationDto";

const MAX_DAYS = 62;

interface IRequest {
  from: string;
  to: string;
  gymId?: string;
}

export class FindCalendarService {
  constructor(private readonly reservationRepository: IReservationRepository) {}

  async execute({ from, to, gymId }: IRequest): Promise<{ days: IDaySummaryDto[] }> {
    const span = (Date.parse(to) - Date.parse(from)) / 86_400_000;
    if (span < 0 || span > MAX_DAYS) throw new AppError(`Escolha um período de até ${MAX_DAYS} dias.`, 400);

    return { days: await this.reservationRepository.summarizeByDate(from, to, gymId) };
  }
}
