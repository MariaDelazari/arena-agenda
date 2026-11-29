import type { IPermissionGroupRepository } from "@/modules/permission_groups/domain/repositories/IPermissionGroupRepository";
import { TypeOrmPermissionGroupRepository } from "../typeorm/repositories/TypeOrmPermissionGroupRepository";

export function makePermissionGroupRepository(): IPermissionGroupRepository {
  return new TypeOrmPermissionGroupRepository();
}
