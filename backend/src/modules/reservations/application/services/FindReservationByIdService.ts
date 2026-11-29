import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import type { EntityManager } from "typeorm";
import { AppError } from "@/shared/errors/AppError";
import type { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import type { Reservation } from "@/modules/reservations/domain/models/Reservation";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";

interface IRequest {
  user: Express.Request["user"];
  id: string;
  kind: ReservationKind;
}

export class FindReservationByIdService {
  constructor(private readonly reservationRepository: IReservationRepository) {}

  async execute({ user, id, kind }: IRequest, manager?: EntityManager): Promise<{ reservation: Reservation }> {
    const reservation = await this.reservationRepository.findById(id, manager);

    if (!reservation || reservation.kind !== kind) throw new AppError("Agendamento não encontrado.", 404);

    const owner = reservation.userId === user.id || reservation.client?.personId === user.personId;
    if (!hasPermission(user, Permissions.AGENDAMENTOS_GERENCIAR) && !owner) {
      throw new AppError("Você não tem acesso a este agendamento.", 403);
    }

    return { reservation };
  }
}
