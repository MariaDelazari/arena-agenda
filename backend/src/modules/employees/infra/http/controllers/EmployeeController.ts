import type { Request, Response } from "express";
import { idParamsSchema } from "@/shared/infra/http/schemas/idParamsSchema";
import {
  makeCreateEmployeeService,
  makeFindEmployeeByIdService,
  makeFindEmployeesService,
  makeUpdateEmployeeService,
} from "@/modules/employees/infra/factories/makeEmployeeServices";
import { atualizarFuncionarioBodySchema, criarFuncionarioBodySchema } from "@/modules/employees/infra/schemas/employeeSchemas";
import { listarPessoasQuerySchema } from "@/modules/people/infra/schemas/paginatedPeopleQuerySchema";
import { EmployeeViewModel } from "../viewModels/EmployeeViewModel";

export class EmployeeController {
  async findAll(request: Request, response: Response): Promise<Response> {
    const filter = listarPessoasQuerySchema.parse(request.query);
    const { data, total } = await makeFindEmployeesService().execute(filter);
    return response.json(EmployeeViewModel.toHTTPList(data, { page: filter.page, limit: filter.limit, total }));
  }

  async findById(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const { employee } = await makeFindEmployeeByIdService().execute({ id });
    return response.json(EmployeeViewModel.toHTTP(employee));
  }

  async create(request: Request, response: Response): Promise<Response> {
    const data = criarFuncionarioBodySchema.parse(request.body);
    const { employee } = await makeCreateEmployeeService().execute({ actorId: request.user.id, data });
    return response.status(201).json(EmployeeViewModel.toHTTP(employee));
  }

  async update(request: Request, response: Response): Promise<Response> {
    const { id } = idParamsSchema.parse(request.params);
    const data = atualizarFuncionarioBodySchema.parse(request.body);
    const { employee } = await makeUpdateEmployeeService().execute({ actor: request.user, id, data });
    return response.json(EmployeeViewModel.toHTTP(employee));
  }
}
