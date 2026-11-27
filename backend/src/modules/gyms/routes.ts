import { Router } from "express";
import { ensureAdmin } from "../../shared/infra/http/middlewares/ensureAdmin";
import { GymController } from "./controllers/GymController";

const controller = new GymController();

export const gymRoutes = Router();

gymRoutes.get("/", controller.list);
gymRoutes.get("/:id", controller.show);
gymRoutes.get("/:id/schedule", controller.schedule);
gymRoutes.post("/", ensureAdmin, controller.create);
gymRoutes.patch("/:id", ensureAdmin, controller.update);
gymRoutes.delete("/:id", ensureAdmin, controller.remove);
gymRoutes.put("/:id/hours", ensureAdmin, controller.saveHours);
gymRoutes.put("/:id/exceptions", ensureAdmin, controller.saveException);
gymRoutes.delete("/:id/exceptions/:exceptionId", ensureAdmin, controller.deleteException);
