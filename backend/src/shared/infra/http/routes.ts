import { Router } from "express";
import { authRoutes } from "../../../modules/auth/routes";
import { gymRoutes } from "../../../modules/gyms/routes";
import { userRoutes } from "../../../modules/users/routes";
import { ensureAuthenticated } from "./middlewares/ensureAuthenticated";

export const routes = Router();

routes.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});
routes.use("/auth", authRoutes);

// Todas as rotas abaixo exigem um usuário autenticado.
routes.use(ensureAuthenticated);
routes.use("/users", userRoutes);
routes.use("/gyms", gymRoutes);
