import type { Request, Response } from "express";
import { idParamsSchema } from "@/shared/infra/http/schemas/idParamsSchema";
import {
  makeFindRequestLogByIdService,
  makeFindRequestLogsService,
  makeFindRequestLogSummaryService,
} from "@/modules/logs/infra/factories/makeRequestLogServices";
import { requestLogsQuerySchema } from "@/modules/logs/infra/schemas/requestLogSchemas";
import { RequestLogViewModel } from "../viewModels/RequestLogViewModel";

export class RequestLogController {
  async findAll(request: Request, response: Response): Promise<Response> {
    const filter = requestLogsQuerySchema.parse(request.query);
    const { data, total } = await makeFindRequestLogsService().execute(filter);
    return response.json(RequestLogViewModel.toHTTPList(data, { page: filter.page, limit: filter.limit, total }));
  }

  async summary(_request: Request, response: Response): Promise<Response> {
    return response.json(await makeFindRequestLogSummaryService().execute());
  }

  async findById(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { log } = await makeFindRequestLogByIdService().execute({ id });
    return response.json(RequestLogViewModel.toHTTP(log));
  }
}
