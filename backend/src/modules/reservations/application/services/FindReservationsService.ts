import { Role } from "@/modules/users/domain/enums/Role";
import type { Reservation } from "@/modules/reservations/domain/models/Reservation";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import type { IFilterReservationsDto } from "../dto/IFilterReservationsDto";

interface IRequest {
  user: Express.Request["user"];
  onlyMine: boolean;
  filter: Omit<IFilterReservationsDto, "userId">;
}

export class FindReservationsService {
  constructor(private readonly reservationRepository: IReservationRepository) {}

  async execute({ user, onlyMine, filter }: IRequest): Promise<IPaginatedResult<Reservation>> {
    const userId = user.role !== Role.ADMIN || onlyMine ? user.id : undefined;
    return this.reservationRepository.findAll({ ...filter, userId });
  }
}
