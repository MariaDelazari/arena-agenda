import type { AuditEvent } from "../../../audit/domain/models/AuditEvent";
import type { IAuditEventRepository } from "../../../audit/domain/repositories/IAuditEventRepository";
import type { ReservationKind } from "../../domain/enums/ReservationKind";
import type { FindReservationByIdService } from "./FindReservationByIdService";

interface IRequest {
  user: Express.Request["user"];
  id: string;
  kind: ReservationKind;
}

export class FindReservationHistoryService {
  constructor(
    private readonly findReservationById: FindReservationByIdService,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ user, id, kind }: IRequest): Promise<{ events: AuditEvent[] }> {
    await this.findReservationById.execute({ user, id, kind });
    return { events: await this.auditEventRepository.findByEntity("reservation", id) };
  }
}
