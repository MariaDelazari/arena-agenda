import type { EntityManager } from "typeorm";
import { AppError } from "@/shared/errors/AppError";
import { Role } from "@/modules/users/domain/enums/Role";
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

    if (user.role !== Role.ADMIN && reservation.userId !== user.id) {
      throw new AppError("Você não tem acesso a este agendamento.", 403);
    }

    return { reservation };
  }
}
