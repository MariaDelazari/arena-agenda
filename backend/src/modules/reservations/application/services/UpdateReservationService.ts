import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import { ReservationStatus } from "@/modules/reservations/domain/enums/ReservationStatus";
import type { Reservation } from "@/modules/reservations/domain/models/Reservation";
import type { IOccupiedSlotRepository } from "@/modules/reservations/domain/repositories/IOccupiedSlotRepository";
import type { IReservationRepository } from "@/modules/reservations/domain/repositories/IReservationRepository";
import { assertCanChangeReservation } from "@/modules/reservations/domain/utils/booking";
import type { IReservationRequestDto } from "../dto/IReservationDto";
import type { FindReservationByIdService } from "./FindReservationByIdService";
import type { PrepareReservationService } from "./PrepareReservationService";
import type { ResolveReservationClientService } from "./ResolveReservationClientService";

interface IDependencies {
  reservationRepository: IReservationRepository;
  occupiedSlotRepository: IOccupiedSlotRepository;
  auditEventRepository: IAuditEventRepository;
  findReservationById: FindReservationByIdService;
  prepareReservation: PrepareReservationService;
  resolveClient: ResolveReservationClientService;
}

interface IRequest {
  user: Express.Request["user"];
  id: string;
  kind: ReservationKind;
  data: IReservationRequestDto;
}

export class UpdateReservationService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ user, id, kind, data }: IRequest): Promise<{ reservation: Reservation }> {
    const { reservationRepository, occupiedSlotRepository, auditEventRepository, findReservationById, prepareReservation, resolveClient } = this.deps;

    await reservationRepository.runInTransaction(async (manager) => {
      const { reservation } = await findReservationById.execute({ user, id, kind }, manager);

      if (reservation.status !== ReservationStatus.CONFIRMED) {
        throw new AppError("Agendamentos cancelados não podem ser remarcados.", 409);
      }
      assertCanChangeReservation(reservation, hasPermission(user, Permissions.AGENDAMENTOS_GERENCIAR));

      const before = { gymId: reservation.gymId, date: reservation.date, starts: reservation.starts, ends: reservation.ends };
      await occupiedSlotRepository.release(id, manager);
      const interval = await prepareReservation.execute({ kind, data, canBookOutsideHours: hasPermission(user, Permissions.AGENDAMENTOS_FORA_DO_HORARIO), excludeId: id }, manager);

      const { gym: _gym, user: _user, client: _client, ...current } = reservation;
      const clientId = data.clientId !== undefined && reservation.kind === "BOOKING" ? await resolveClient.execute({ actor: user, clientId: data.clientId }, manager) : reservation.clientId;
      const updated = { ...current, ...interval, clientId, gymId: data.gymId, date: data.date, title: data.title, notes: data.notes, outsideHours: Boolean(data.outsideHours) };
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
