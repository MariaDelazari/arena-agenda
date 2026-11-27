import { AppError } from "../../../../shared/errors/AppError";
import type { IAuditEventRepository } from "../../../audit/domain/repositories/IAuditEventRepository";
import type { ReservationKind } from "../../domain/enums/ReservationKind";
import { ReservationStatus } from "../../domain/enums/ReservationStatus";
import type { Reservation } from "../../domain/models/Reservation";
import type { IOccupiedSlotRepository } from "../../domain/repositories/IOccupiedSlotRepository";
import type { IReservationRepository } from "../../domain/repositories/IReservationRepository";
import type { IReservationRequestDto } from "../dto/IReservationDto";
import type { FindReservationByIdService } from "./FindReservationByIdService";
import type { PrepareReservationService } from "./PrepareReservationService";

interface IDependencies {
  reservationRepository: IReservationRepository;
  occupiedSlotRepository: IOccupiedSlotRepository;
  auditEventRepository: IAuditEventRepository;
  findReservationById: FindReservationByIdService;
  prepareReservation: PrepareReservationService;
}

interface IRequest {
  user: Express.Request["user"];
  id: string;
  kind: ReservationKind;
  data: IReservationRequestDto;
}

/** Remarca uma reserva futura. Se a validação falhar, a original é mantida. */
export class UpdateReservationService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ user, id, kind, data }: IRequest): Promise<{ reservation: Reservation }> {
    const { reservationRepository, occupiedSlotRepository, auditEventRepository, findReservationById, prepareReservation } = this.deps;

    await reservationRepository.runInTransaction(async (manager) => {
      const { reservation } = await findReservationById.execute({ user, id, kind }, manager);

      if (reservation.status !== ReservationStatus.CONFIRMED || reservation.startsAt <= new Date()) {
        throw new AppError("Somente agendamentos futuros e confirmados podem ser editados.", 409);
      }

      const before = { gymId: reservation.gymId, date: reservation.date, starts: reservation.starts, ends: reservation.ends };
      await occupiedSlotRepository.release(id, manager);
      const interval = await prepareReservation.execute({ kind, data, excludeId: id }, manager);

      const { gym: _gym, user: _user, ...current } = reservation;
      const updated = { ...current, ...interval, gymId: data.gymId, date: data.date, title: data.title, notes: data.notes };
      await reservationRepository.save(updated, manager);
      await occupiedSlotRepository.occupy(updated, manager);
      await auditEventRepository.create(
        { actorId: user.id, entityType: "reservation", entityId: id, action: "UPDATED", details: { before, after: { gymId: data.gymId, date: data.date, starts: interval.starts, ends: interval.ends } } },
        manager,
      );
    });

    return { reservation: (await reservationRepository.findById(id))! };
  }
}
