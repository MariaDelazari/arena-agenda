import { Router } from "express";
import { ensureAuthenticated } from "../../shared/infra/http/middlewares/ensureAuthenticated";
import { AuthController } from "./controllers/AuthController";

const controller = new AuthController();

export const authRoutes = Router();

authRoutes.post("/register", controller.register);
authRoutes.post("/login", controller.login);
authRoutes.post("/refresh", controller.refresh);
authRoutes.post("/logout", controller.logout);
authRoutes.get("/me", ensureAuthenticated, controller.me);
authRoutes.patch("/password", ensureAuthenticated, controller.changePassword);
