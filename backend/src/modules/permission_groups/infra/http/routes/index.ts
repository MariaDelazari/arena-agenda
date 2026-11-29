import { Router } from "express";
import { ensureAnyPermission, ensurePermission } from "@/shared/infra/http/middleware/ensurePermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { PermissionGroupController } from "../controllers/PermissionGroupController";

const permissionGroupRoutes = Router();
const permissionGroupController = new PermissionGroupController();

permissionGroupRoutes.get("/permissions", ensurePermission(Permissions.GRUPOS_PERMISSAO_VISUALIZAR), permissionGroupController.permissions);
permissionGroupRoutes.get(
  "/",
  ensureAnyPermission(Permissions.GRUPOS_PERMISSAO_VISUALIZAR, Permissions.FUNCIONARIOS_CRIAR, Permissions.FUNCIONARIOS_EDITAR),
  permissionGroupController.findAll,
);
permissionGroupRoutes.get("/:id", ensurePermission(Permissions.GRUPOS_PERMISSAO_VISUALIZAR), permissionGroupController.findById);
permissionGroupRoutes.post("/", ensurePermission(Permissions.GRUPOS_PERMISSAO_GERENCIAR), permissionGroupController.create);
permissionGroupRoutes.put("/:id", ensurePermission(Permissions.GRUPOS_PERMISSAO_GERENCIAR), permissionGroupController.update);
permissionGroupRoutes.delete("/:id", ensurePermission(Permissions.GRUPOS_PERMISSAO_GERENCIAR), permissionGroupController.delete);

export { permissionGroupRoutes };
