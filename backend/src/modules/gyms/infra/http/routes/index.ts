import { Router } from "express";
import { ensurePermission } from "@/shared/infra/http/middleware/ensurePermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { GymController } from "../controllers/GymController";
import { GymScheduleController } from "../controllers/GymScheduleController";

const gymRoutes = Router();
const gymController = new GymController();
const scheduleController = new GymScheduleController();

gymRoutes.get("/", gymController.findAll);
gymRoutes.get("/:id", gymController.findById);
gymRoutes.post("/", ensurePermission(Permissions.GINASIOS_CRIAR), gymController.create);
gymRoutes.patch("/:id", ensurePermission(Permissions.GINASIOS_EDITAR), gymController.update);
gymRoutes.delete("/:id", ensurePermission(Permissions.GINASIOS_EXCLUIR), gymController.delete);

gymRoutes.get("/:id/schedule", scheduleController.findByGym);
gymRoutes.put("/:id/hours", ensurePermission(Permissions.FUNCIONAMENTO_CONFIGURAR), scheduleController.updateHours);
gymRoutes.put("/:id/exceptions", ensurePermission(Permissions.FUNCIONAMENTO_CONFIGURAR), scheduleController.saveException);
gymRoutes.delete("/:id/exceptions/:exceptionId", ensurePermission(Permissions.FUNCIONAMENTO_CONFIGURAR), scheduleController.deleteException);

export { gymRoutes };
