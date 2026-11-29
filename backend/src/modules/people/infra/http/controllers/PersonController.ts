import type { Request, Response } from "express";
import { makeFindPeopleService } from "@/modules/people/infra/factories/makePersonServices";
import { listarCadastroPessoasQuerySchema } from "@/modules/people/infra/schemas/paginatedPeopleQuerySchema";

export class PersonController {
  async findAll(request: Request, response: Response): Promise<Response> {
    const filter = listarCadastroPessoasQuerySchema.parse(request.query);
    const { data, total } = await makeFindPeopleService().execute(filter);
    return response.json({ data, meta: { page: filter.page, limit: filter.limit, total } });
  }
}
