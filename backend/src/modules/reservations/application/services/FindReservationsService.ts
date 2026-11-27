import { Role } from "../../../users/domain/enums/Role";
import type { Reservation } from "../../domain/models/Reservation";
import type { IReservationRepository } from "../../domain/repositories/IReservationRepository";
import type { IFilterReservationsDto } from "../dto/IFilterReservationsDto";

interface IRequest {
  user: Express.Request["user"];
  onlyMine: boolean;
  filter: Omit<IFilterReservationsDto, "userId">;
}

export class FindReservationsService {
  constructor(private readonly reservationRepository: IReservationRepository) {}

  async execute({ user, onlyMine, filter }: IRequest): Promise<{ reservations: Reservation[] }> {
    // Usuários comuns só veem as próprias reservas.
    const userId = user.role !== Role.ADMIN || onlyMine ? user.id : undefined;
    return { reservations: await this.reservationRepository.findAll({ ...filter, userId }) };
  }
}
