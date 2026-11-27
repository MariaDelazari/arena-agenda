import { Router } from "express";
import { ensureAdmin } from "../../shared/infra/http/middlewares/ensureAdmin";
import { UserController } from "./controllers/UserController";

const controller = new UserController();

export const userRoutes = Router();

userRoutes.patch("/me", controller.updateProfile);
userRoutes.get("/", ensureAdmin, controller.list);
userRoutes.patch("/:id", ensureAdmin, controller.updateAccess);
