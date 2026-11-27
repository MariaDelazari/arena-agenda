import type { Request, Response } from "express";
import { idParam } from "../../../shared/infra/http/params";
import { accessSchema, listQuerySchema, profileSchema } from "../schemas";
import { UserService } from "../services/UserService";

export class UserController {
  private readonly service = new UserService();

  list = async (request: Request, response: Response) => {
    const { q } = listQuerySchema.parse(request.query);
    response.json(await this.service.list(q));
  };

  updateProfile = async (request: Request, response: Response) => {
    response.json(await this.service.updateProfile(request.user, profileSchema.parse(request.body)));
  };

  updateAccess = async (request: Request, response: Response) => {
    const id = idParam(request);
    response.json(await this.service.updateAccess(request.user, id, accessSchema.parse(request.body)));
  };
}
