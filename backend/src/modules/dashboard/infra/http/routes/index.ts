import { Router } from "express";
import { ensurePermission } from "@/shared/infra/http/middleware/ensurePermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { DashboardController } from "../controllers/DashboardController";

const dashboardRoutes = Router();
const dashboardController = new DashboardController();

dashboardRoutes.get("/", ensurePermission(Permissions.DASHBOARD_VISUALIZAR), dashboardController.find);

export { dashboardRoutes };
