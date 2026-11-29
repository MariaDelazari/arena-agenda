import { makeAuditEventRepository } from "@/modules/audit/infra/factories/makeAuditEventRepository";
import { CreatePermissionGroupService } from "@/modules/permission_groups/application/services/CreatePermissionGroupService";
import { DeletePermissionGroupService } from "@/modules/permission_groups/application/services/DeletePermissionGroupService";
import { FindPermissionGroupByIdService } from "@/modules/permission_groups/application/services/FindPermissionGroupByIdService";
import { FindPermissionGroupsService } from "@/modules/permission_groups/application/services/FindPermissionGroupsService";
import { UpdatePermissionGroupService } from "@/modules/permission_groups/application/services/UpdatePermissionGroupService";
import { makePermissionGroupRepository } from "./makePermissionGroupRepository";

export function makeFindPermissionGroupsService() {
  return new FindPermissionGroupsService(makePermissionGroupRepository());
}

export function makeFindPermissionGroupByIdService() {
  return new FindPermissionGroupByIdService(makePermissionGroupRepository());
}

export function makeCreatePermissionGroupService() {
  return new CreatePermissionGroupService(makePermissionGroupRepository(), makeAuditEventRepository());
}

export function makeUpdatePermissionGroupService() {
  return new UpdatePermissionGroupService(makePermissionGroupRepository(), makeAuditEventRepository());
}

export function makeDeletePermissionGroupService() {
  return new DeletePermissionGroupService(makePermissionGroupRepository(), makeAuditEventRepository());
}
