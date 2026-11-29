import type { EntityManager } from "typeorm";
import type { IPermissionGroupDto } from "@/modules/permission_groups/application/dto/IPermissionGroupDto";
import type { PermissionGroup } from "../models/PermissionGroup";

export interface IPermissionGroupRepository {
  create(data: IPermissionGroupDto, manager?: EntityManager): Promise<PermissionGroup>;
  findAll(filter: { search: string; active?: boolean }): Promise<(PermissionGroup & { employees: number })[]>;
  findById(id: string, manager?: EntityManager): Promise<PermissionGroup | null>;
  findByName(name: string, manager?: EntityManager): Promise<PermissionGroup | null>;
  countEmployees(id: string, manager?: EntityManager): Promise<number>;
  existsActiveManager(manager?: EntityManager): Promise<boolean>;
  lockManagers(manager: EntityManager): Promise<void>;
  save(group: PermissionGroup, manager?: EntityManager): Promise<PermissionGroup>;
  delete(id: string, manager?: EntityManager): Promise<void>;
  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T>;
}
