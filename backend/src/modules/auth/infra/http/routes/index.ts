import { Router } from "express";
import { ensureAuthenticated } from "@/shared/infra/http/middleware/ensureAuthenticated";
import { loginRateLimit } from "@/shared/infra/http/middleware/loginRateLimit";
import { AuthController } from "../controllers/AuthController";

const authRoutes = Router();
const authController = new AuthController();

authRoutes.post("/register", authController.register);
authRoutes.post("/login", loginRateLimit, authController.authenticate);
authRoutes.post("/refresh", authController.refresh);
authRoutes.post("/logout", authController.logout);
authRoutes.post("/forgot-password", authController.forgotPassword);
authRoutes.post("/reset-password", authController.resetPassword);
authRoutes.get("/me", ensureAuthenticated, authController.me);

export { authRoutes };
