import { Router } from "express";
import { ensurePermission } from "@/shared/infra/http/middleware/ensurePermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { EmployeeController } from "../controllers/EmployeeController";

const employeeRoutes = Router();
const employeeController = new EmployeeController();

employeeRoutes.get("/", ensurePermission(Permissions.FUNCIONARIOS_VISUALIZAR), employeeController.findAll);
employeeRoutes.get("/:id", ensurePermission(Permissions.FUNCIONARIOS_VISUALIZAR), employeeController.findById);
employeeRoutes.post("/", ensurePermission(Permissions.FUNCIONARIOS_CRIAR), employeeController.create);
employeeRoutes.put("/:id", ensurePermission(Permissions.FUNCIONARIOS_EDITAR), employeeController.update);

export { employeeRoutes };
