import type { Request, Response } from "express";
import { idParamsSchema } from "@/shared/infra/http/schemas/idParamsSchema";
import {
  makeCreateClientService,
  makeFindClientByIdService,
  makeFindClientsService,
  makeReviewClientService,
  makeUpdateClientService,
} from "@/modules/clients/infra/factories/makeClientServices";
import { atualizarClienteBodySchema, criarClienteBodySchema } from "@/modules/clients/infra/schemas/clientSchemas";
import { listarClientesQuerySchema } from "@/modules/clients/infra/schemas/clientSchemas";
import { ClientViewModel } from "../viewModels/ClientViewModel";

export class ClientController {
  async findAll(request: Request, response: Response): Promise<Response> {
    const filter = listarClientesQuerySchema.parse(request.query);
    const { data, total } = await makeFindClientsService().execute(filter);
    return response.json(ClientViewModel.toHTTPList(data, { page: filter.page, limit: filter.limit, total }));
  }

  async findById(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { client } = await makeFindClientByIdService().execute({ id });
    return response.json(ClientViewModel.toHTTP(client));
  }

  async create(request: Request, response: Response): Promise<Response> {
    const data = criarClienteBodySchema.parse(request.body);
    const { client } = await makeCreateClientService().execute({ actorId: request.user.id, data });
    return response.status(201).json(ClientViewModel.toHTTP(client));
  }

  async approve(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { client } = await makeReviewClientService().execute({ actorId: request.user.id, id, approve: true });
    return response.json(ClientViewModel.toHTTP(client));
  }

  async reject(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { client } = await makeReviewClientService().execute({ actorId: request.user.id, id, approve: false });
    return response.json(ClientViewModel.toHTTP(client));
  }

  async update(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const data = atualizarClienteBodySchema.parse(request.body);
    const { client } = await makeUpdateClientService().execute({ actorId: request.user.id, id, data });
    return response.json(ClientViewModel.toHTTP(client));
  }
}
