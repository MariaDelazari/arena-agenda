import { Router } from "express";
import { ensurePermission } from "@/shared/infra/http/middleware/ensurePermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { RequestLogController } from "../controllers/RequestLogController";

const requestLogRoutes = Router();
const requestLogController = new RequestLogController();

requestLogRoutes.use(ensurePermission(Permissions.LOGS_VISUALIZAR));
requestLogRoutes.get("/", requestLogController.findAll);
requestLogRoutes.get("/summary", requestLogController.summary);
requestLogRoutes.get("/:id", requestLogController.findById);

export { requestLogRoutes };
