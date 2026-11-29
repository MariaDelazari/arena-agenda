import { Router } from "express";
import { ProfileController } from "../controllers/ProfileController";

const userRoutes = Router();
const profileController = new ProfileController();

userRoutes.patch("/me", profileController.update);
userRoutes.patch("/me/password", profileController.changePassword);

export { userRoutes };
