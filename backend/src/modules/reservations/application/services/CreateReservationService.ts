import type { IAuditEventRepository } from "../../../audit/domain/repositories/IAuditEventRepository";
import type { ReservationKind } from "../../domain/enums/ReservationKind";
import type { Reservation } from "../../domain/models/Reservation";
import type { IOccupiedSlotRepository } from "../../domain/repositories/IOccupiedSlotRepository";
import type { IReservationRepository } from "../../domain/repositories/IReservationRepository";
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
  kind: ReservationKind;
  data: IReservationRequestDto;
}

/**
 * Valida e grava a reserva e seus blocos de 30 minutos na mesma transação.
 * Se outra requisição ocupar o horário ao mesmo tempo, a chave dos blocos falha e nada é gravado.
 */
export class CreateReservationService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ userId, kind, data }: IRequest): Promise<{ reservation: Reservation }> {
    const { reservationRepository, occupiedSlotRepository, auditEventRepository, prepareReservation } = this.deps;

    const id = await reservationRepository.runInTransaction(async (manager) => {
      const interval = await prepareReservation.execute({ kind, data }, manager);
      const reservation = await reservationRepository.create(
        { gymId: data.gymId, userId, kind, date: data.date, title: data.title, notes: data.notes, ...interval },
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
