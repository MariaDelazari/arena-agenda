import { hasPermission } from "@/modules/permission_groups/domain/utils/hasPermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import type { Request, Response } from "express";
import { idParamsSchema } from "@/shared/infra/http/schemas/idParamsSchema";
import type { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import { ReservationKind as Kind } from "@/modules/reservations/domain/enums/ReservationKind";
import {
  makeCancelReservationService,
  makeCreateReservationService,
  makeFindAvailabilityService,
  makeFindAvailableDaysService,
  makeFindCalendarService,
  makeFindDayScheduleService,
  makeFindReservationByIdService,
  makeFindReservationHistoryService,
  makeFindReservationsService,
  makeFindWeekScheduleService,
  makeUpdateReservationService,
} from "@/modules/reservations/infra/factories/makeReservationServices";
import {
  bloqueioBodySchema,
  calendarioQuerySchema,
  diaQuerySchema,
  diasDisponiveisQuerySchema,
  disponibilidadeQuerySchema,
  listarReservasQuerySchema,
  reservaBodySchema,
  semanaQuerySchema,
} from "@/modules/reservations/infra/schemas/reservationSchemas";
import { ReservationViewModel } from "../viewModels/ReservationViewModel";

function kindOf(response: Response): ReservationKind {
  return response.locals.kind;
}

function parseBody(kind: ReservationKind, body: unknown) {
  return kind === Kind.BOOKING ? reservaBodySchema.parse(body) : bloqueioBodySchema.parse(body);
}

export class ReservationController {
  async findAll(request: Request, response: Response): Promise<Response> {
    const { mine, ...filter } = listarReservasQuerySchema.parse(request.query);
    const { data, total } = await makeFindReservationsService().execute({
      user: request.user,
      onlyMine: mine,
      filter: { ...filter, kind: kindOf(response) },
    });
    return response.json(ReservationViewModel.toHTTPList(data, { page: filter.page, limit: filter.limit, total }));
  }

  async findById(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { reservation } = await makeFindReservationByIdService().execute({ user: request.user, id, kind: kindOf(response) });
    return response.json(ReservationViewModel.toHTTP(reservation));
  }

  async create(request: Request, response: Response): Promise<Response> {
    const kind = kindOf(response);
    const data = parseBody(kind, request.body);
    const { reservation } = await makeCreateReservationService().execute({ userId: request.user.id, canBookOutsideHours: hasPermission(request.user, Permissions.AGENDAMENTOS_FORA_DO_HORARIO), kind, data });
    return response.status(201).json(ReservationViewModel.toHTTP(reservation));
  }

  async update(request: Request, response: Response): Promise<Response> {
    const kind = kindOf(response);
    const { id } = idParamsSchema.parse(request.params);
    const data = parseBody(kind, request.body);
    const { reservation } = await makeUpdateReservationService().execute({ user: request.user, id, kind, data });
    return response.json(ReservationViewModel.toHTTP(reservation));
  }

  async cancel(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { reservation } = await makeCancelReservationService().execute({ user: request.user, id, kind: kindOf(response) });
    return response.json(ReservationViewModel.toHTTP(reservation));
  }

  async history(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { events } = await makeFindReservationHistoryService().execute({ user: request.user, id, kind: kindOf(response) });
    return response.json(ReservationViewModel.toHTTPHistory(events));
  }

  async week(request: Request, response: Response): Promise<Response> {
    const { gymId, start } = semanaQuerySchema.parse(request.query);
    return response.json(await makeFindWeekScheduleService().execute({ userId: request.user.id, gymId, start }));
  }

  async day(request: Request, response: Response): Promise<Response> {
    const { date } = diaQuerySchema.parse(request.query);
    return response.json(await makeFindDayScheduleService().execute({ userId: request.user.id, date }));
  }

  async calendar(request: Request, response: Response): Promise<Response> {
    const query = calendarioQuerySchema.parse(request.query);
    return response.json(await makeFindCalendarService().execute(query));
  }

  async availableDays(request: Request, response: Response): Promise<Response> {
    const query = diasDisponiveisQuerySchema.parse(request.query);
    return response.json(await makeFindAvailableDaysService().execute({ user: request.user, ...query }));
  }

  async availability(request: Request, response: Response): Promise<Response> {
    const query = disponibilidadeQuerySchema.parse(request.query);
    return response.json(await makeFindAvailabilityService().execute({ user: request.user, ...query }));
  }
}
