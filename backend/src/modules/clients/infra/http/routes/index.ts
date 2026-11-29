import { Router } from "express";
import { ensurePermission } from "@/shared/infra/http/middleware/ensurePermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { ClientController } from "../controllers/ClientController";

const clientRoutes = Router();
const clientController = new ClientController();

clientRoutes.get("/", ensurePermission(Permissions.CLIENTES_VISUALIZAR), clientController.findAll);
clientRoutes.get("/:id", ensurePermission(Permissions.CLIENTES_VISUALIZAR), clientController.findById);
clientRoutes.post("/", ensurePermission(Permissions.CLIENTES_CRIAR), clientController.create);
clientRoutes.put("/:id", ensurePermission(Permissions.CLIENTES_EDITAR), clientController.update);
clientRoutes.patch("/:id/approve", ensurePermission(Permissions.CLIENTES_APROVAR), clientController.approve);
clientRoutes.patch("/:id/reject", ensurePermission(Permissions.CLIENTES_APROVAR), clientController.reject);

export { clientRoutes };
