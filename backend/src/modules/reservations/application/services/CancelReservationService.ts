import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import { Role } from "@/modules/users/domain/enums/Role";
import type { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import { ReservationStatus } from "@/modules/reservations/domain/enums/ReservationStatus";
import type { Reservation } from "@/modules/reservations/domain/models/Reservation";
import type { IOccupiedSlotRepository } from "@/modules/reservations/domain/repositories/IOccupiedSlotRepository";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import type { FindReservationByIdService } from "./FindReservationByIdService";

interface IDependencies {
  reservationRepository: IReservationRepository;
  occupiedSlotRepository: IOccupiedSlotRepository;
  auditEventRepository: IAuditEventRepository;
  findReservationById: FindReservationByIdService;
}

interface IRequest {
  user: Express.Request["user"];
  id: string;
  kind: ReservationKind;
}

export class CancelReservationService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ user, id, kind }: IRequest): Promise<{ reservation: Reservation }> {
    const { reservationRepository, occupiedSlotRepository, auditEventRepository, findReservationById } = this.deps;

    await reservationRepository.runInTransaction(async (manager) => {
      const { reservation } = await findReservationById.execute({ user, id, kind }, manager);

      if (reservation.status === ReservationStatus.CANCELLED) return;

      const now = Date.now();
      if (reservation.startsAt.getTime() <= now) {
        throw new AppError("Agendamentos iniciados não podem ser cancelados.", 409);
      }
      if (user.role !== Role.ADMIN && reservation.startsAt.getTime() < now + reservation.gym!.cancelLeadMinutes * 60_000) {
        throw new AppError("A antecedência mínima de cancelamento foi ultrapassada.", 409);
      }

      await occupiedSlotRepository.release(id, manager);
      const { gym: _gym, user: _user, ...current } = reservation;
      await reservationRepository.save({ ...current, status: ReservationStatus.CANCELLED }, manager);
      await auditEventRepository.create({ actorId: user.id, entityType: "reservation", entityId: id, action: "CANCELLED" }, manager);
    });

    return { reservation: (await reservationRepository.findById(id))! };
  }
}
