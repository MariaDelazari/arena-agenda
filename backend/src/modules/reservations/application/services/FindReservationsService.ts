import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import type { Reservation } from "@/modules/reservations/domain/models/Reservation";
import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import type { IFilterReservationsDto } from "../dto/IFilterReservationsDto";

interface IRequest {
  user: Express.Request["user"];
  onlyMine: boolean;
  filter: Omit<IFilterReservationsDto, "owner">;
}

export class FindReservationsService {
  constructor(private readonly reservationRepository: IReservationRepository) {}

  async execute({ user, onlyMine, filter }: IRequest): Promise<IPaginatedResult<Reservation>> {
    const restricted = !hasPermission(user, Permissions.AGENDAMENTOS_GERENCIAR) || onlyMine;
    return this.reservationRepository.findAll({ ...filter, owner: restricted ? { userId: user.id, personId: user.personId } : undefined });
  }
}
