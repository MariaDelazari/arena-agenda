import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";
import type { Reservation } from "@/modules/reservations/domain/models/Reservation";
import type { IOccupiedSlotRepository } from "@/modules/reservations/domain/repositories/IOccupiedSlotRepository";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import type { IReservationRequestDto } from "../dto/IReservationDto";
import type { PrepareReservationService } from "./PrepareReservationService";
import type { ResolveReservationClientService } from "./ResolveReservationClientService";

interface IDependencies {
  reservationRepository: IReservationRepository;
  occupiedSlotRepository: IOccupiedSlotRepository;
  auditEventRepository: IAuditEventRepository;
  prepareReservation: PrepareReservationService;
  resolveClient: ResolveReservationClientService;
}

interface IRequest {
  actor: Express.Request["user"];
  kind: ReservationKind;
  data: IReservationRequestDto;
}

export class CreateReservationService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ actor, kind, data }: IRequest): Promise<{ reservation: Reservation }> {
    const { reservationRepository, occupiedSlotRepository, auditEventRepository, prepareReservation, resolveClient } = this.deps;
    const userId = actor.id;
    const canBookOutsideHours = hasPermission(actor, Permissions.AGENDAMENTOS_FORA_DO_HORARIO);

    const id = await reservationRepository.runInTransaction(async (manager) => {
      const interval = await prepareReservation.execute({ kind, data, canBookOutsideHours }, manager);
      const clientId = kind === ReservationKind.BOOKING ? await resolveClient.execute({ actor, clientId: data.clientId }, manager) : null;
      const reservation = await reservationRepository.create(
        { gymId: data.gymId, userId, clientId, kind, date: data.date, title: data.title, notes: data.notes, outsideHours: Boolean(data.outsideHours), ...interval },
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
