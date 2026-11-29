import { Router } from "express";
import { ensurePermission } from "@/shared/infra/http/middleware/ensurePermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { SponsorController } from "../controllers/SponsorController";

const sponsorRoutes = Router();
const sponsorController = new SponsorController();

sponsorRoutes.get("/", ensurePermission(Permissions.PATROCINADORES_VISUALIZAR), sponsorController.findAll);
sponsorRoutes.get("/:id", ensurePermission(Permissions.PATROCINADORES_VISUALIZAR), sponsorController.findById);
sponsorRoutes.post("/", ensurePermission(Permissions.PATROCINADORES_CRIAR), sponsorController.create);
sponsorRoutes.put("/:id", ensurePermission(Permissions.PATROCINADORES_EDITAR), sponsorController.update);
sponsorRoutes.delete("/:id", ensurePermission(Permissions.PATROCINADORES_EXCLUIR), sponsorController.delete);

export { sponsorRoutes };
