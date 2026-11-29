import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import type { Reservation } from "@/modules/reservations/domain/models/Reservation";
import type { IOccupiedSlotRepository } from "@/modules/reservations/domain/repositories/IOccupiedSlotRepository";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import type { IReservationRequestDto } from "../dto/IReservationDto";
import type { PrepareReservationService } from "./PrepareReservationService";

interface IDependencies {
  reservationRepository: IReservationRepository;
  occupiedSlotRepository: IOccupiedSlotRepository;
  auditEventRepository: IAuditEventRepository;
  prepareReservation: PrepareReservationService;
}

interface IRequest {
  userId: string;
  canBookOutsideHours: boolean;
  kind: ReservationKind;
  data: IReservationRequestDto;
}

export class CreateReservationService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ userId, canBookOutsideHours, kind, data }: IRequest): Promise<{ reservation: Reservation }> {
    const { reservationRepository, occupiedSlotRepository, auditEventRepository, prepareReservation } = this.deps;

    const id = await reservationRepository.runInTransaction(async (manager) => {
      const interval = await prepareReservation.execute({ kind, data, canBookOutsideHours }, manager);
      const reservation = await reservationRepository.create(
        { gymId: data.gymId, userId, kind, date: data.date, title: data.title, notes: data.notes, outsideHours: Boolean(data.outsideHours), ...interval },
        manager,
      );
      await occupiedSlotRepository.occupy(reservation, manager);
      await auditEventRepository.create(
        { actorId: userId, entityType: "reservation", entityId: reservation.id, action: "CREATED", details: { date: data.date, start: data.start } },
        manager,
      );
      return reservation.id;
    });

    return { reservation: (await reservationRepository.findById(id))! };
  }
}
