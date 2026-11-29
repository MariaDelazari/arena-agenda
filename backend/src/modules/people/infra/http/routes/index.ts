import { Router } from "express";
import { ensurePermission } from "@/shared/infra/http/middleware/ensurePermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { PersonController } from "../controllers/PersonController";

const personRoutes = Router();
const personController = new PersonController();

personRoutes.get("/", ensurePermission(Permissions.PESSOAS_VISUALIZAR), personController.findAll);

export { personRoutes };
