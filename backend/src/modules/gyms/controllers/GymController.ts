import type { Request, Response } from "express";
import { idParam } from "../../../shared/infra/http/params";
import { exceptionSchema, gymSchema, hoursSchema, listQuerySchema } from "../schemas";
import { GymService } from "../services/GymService";

export class GymController {
  private readonly service = new GymService();

  list = async (request: Request, response: Response) => {
    const { q, active } = listQuerySchema.parse(request.query);
    response.json(await this.service.list(request.user, q, active));
  };

  show = async (request: Request, response: Response) => {
    response.json(await this.service.get(idParam(request)));
  };

  create = async (request: Request, response: Response) => {
    response.status(201).json(await this.service.create(request.user, gymSchema.parse(request.body)));
  };

  update = async (request: Request, response: Response) => {
    const data = gymSchema.partial().parse(request.body);
    response.json(await this.service.update(request.user, idParam(request), data));
  };

  remove = async (request: Request, response: Response) => {
    await this.service.remove(request.user, idParam(request));
    response.status(204).end();
  };

  schedule = async (request: Request, response: Response) => {
    response.json(await this.service.schedule(idParam(request)));
  };

  saveHours = async (request: Request, response: Response) => {
    const id = idParam(request);
    await this.service.saveHours(request.user, id, hoursSchema.parse(request.body).hours);
    response.json(await this.service.schedule(id));
  };

  saveException = async (request: Request, response: Response) => {
    const id = idParam(request);
    await this.service.saveException(request.user, id, exceptionSchema.parse(request.body));
    response.json(await this.service.schedule(id));
  };

  deleteException = async (request: Request, response: Response) => {
    const id = idParam(request);
    await this.service.deleteException(request.user, id, idParam(request, "exceptionId"));
    response.json(await this.service.schedule(id));
  };
}
