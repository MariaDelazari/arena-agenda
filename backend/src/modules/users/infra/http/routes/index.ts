import { Router } from "express";
import { ensureAdmin } from "@/shared/infra/http/middleware/ensureAdmin";
import { ProfileController } from "../controllers/ProfileController";
import { UserController } from "../controllers/UserController";

const userRoutes = Router();
const profileController = new ProfileController();
const userController = new UserController();

userRoutes.patch("/me", profileController.update);
userRoutes.patch("/me/password", profileController.changePassword);
userRoutes.post("/", ensureAdmin, userController.create);
userRoutes.get("/", ensureAdmin, userController.findAll);
userRoutes.get("/:id", ensureAdmin, userController.findById);
userRoutes.patch("/:id/access", ensureAdmin, userController.updateAccess);

export { userRoutes };
