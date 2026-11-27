import { Router } from "express";
import { ensureAdmin } from "../../../../../shared/infra/http/middleware/ensureAdmin";
import { DashboardController } from "../controllers/DashboardController";

const dashboardRoutes = Router();
const dashboardController = new DashboardController();

dashboardRoutes.get("/", ensureAdmin, dashboardController.find);

export { dashboardRoutes };
