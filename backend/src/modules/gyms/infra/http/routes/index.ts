import { Router } from "express";
import { ensureAdmin } from "../../../../../shared/infra/http/middleware/ensureAdmin";
import { GymController } from "../controllers/GymController";
import { GymScheduleController } from "../controllers/GymScheduleController";

const gymRoutes = Router();
const gymController = new GymController();
const scheduleController = new GymScheduleController();

gymRoutes.get("/", gymController.findAll);
gymRoutes.get("/:id", gymController.findById);
gymRoutes.post("/", ensureAdmin, gymController.create);
gymRoutes.patch("/:id", ensureAdmin, gymController.update);
gymRoutes.delete("/:id", ensureAdmin, gymController.delete);

gymRoutes.get("/:id/schedule", scheduleController.findByGym);
gymRoutes.put("/:id/hours", ensureAdmin, scheduleController.updateHours);
gymRoutes.put("/:id/exceptions", ensureAdmin, scheduleController.saveException);
gymRoutes.delete("/:id/exceptions/:exceptionId", ensureAdmin, scheduleController.deleteException);

export { gymRoutes };
