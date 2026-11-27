import { Router } from "express";
import { authRoutes } from "../../../../modules/auth/infra/http/routes";
import { blockRoutes, bookingRoutes } from "../../../../modules/reservations/infra/http/routes";
import { dashboardRoutes } from "../../../../modules/dashboard/infra/http/routes";
import { gymRoutes } from "../../../../modules/gyms/infra/http/routes";
import { userRoutes } from "../../../../modules/users/infra/http/routes";
import { ensureAuthenticated } from "../middleware/ensureAuthenticated";

const routes = Router();

routes.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});
routes.use("/auth", authRoutes);

routes.use(ensureAuthenticated);
routes.use("/dashboard", dashboardRoutes);
routes.use("/users", userRoutes);
routes.use("/gyms", gymRoutes);
routes.use("/bookings", bookingRoutes);
routes.use("/blocks", blockRoutes);

routes.use((_request, response) => {
  response.status(404).json({ status: "error", message: "Endpoint não encontrado." });
});

export { routes };
