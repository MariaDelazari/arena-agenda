import type { Request, Response } from "express";
import { idParamsSchema } from "@/shared/infra/http/schemas/idParamsSchema";
import { listarPessoasQuerySchema } from "@/modules/people/infra/schemas/paginatedPeopleQuerySchema";
import {
  makeDeleteSponsorService,
  makeFindSponsorByIdService,
  makeFindSponsorsService,
  makeSaveSponsorService,
} from "@/modules/sponsors/infra/factories/makeSponsorServices";
import { patrocinadorBodySchema } from "@/modules/sponsors/infra/schemas/sponsorSchemas";
import { SponsorViewModel } from "../viewModels/SponsorViewModel";

export class SponsorController {
  async findAll(request: Request, response: Response): Promise<Response> {
    const filter = listarPessoasQuerySchema.parse(request.query);
    const { data, total } = await makeFindSponsorsService().execute(filter);
    return response.json(SponsorViewModel.toHTTPList(data, { page: filter.page, limit: filter.limit, total }));
  }

  async findById(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { sponsor } = await makeFindSponsorByIdService().execute({ id });
    return response.json(SponsorViewModel.toHTTP(sponsor));
  }

  async create(request: Request, response: Response): Promise<Response> {
    const data = patrocinadorBodySchema.parse(request.body);
    const { sponsor } = await makeSaveSponsorService().execute({ actorId: request.user.id, data });
    return response.status(201).json(SponsorViewModel.toHTTP(sponsor));
  }

  async update(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const data = patrocinadorBodySchema.parse(request.body);
    const { sponsor } = await makeSaveSponsorService().execute({ actorId: request.user.id, id, data });
    return response.json(SponsorViewModel.toHTTP(sponsor));
  }

  async delete(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    await makeDeleteSponsorService().execute({ actorId: request.user.id, id });
    return response.status(204).end();
  }
}
