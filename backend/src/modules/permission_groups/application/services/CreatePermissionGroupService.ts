import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { PermissionGroup } from "@/modules/permission_groups/domain/models/PermissionGroup";
import type { IPermissionGroupRepository } from "@/modules/permission_groups/domain/repositories/IPermissionGroupRepository";
import type { IPermissionGroupDto } from "../dto/IPermissionGroupDto";

export class CreatePermissionGroupService {
  constructor(
    private readonly permissionGroupRepository: IPermissionGroupRepository,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ actorId, data }: { actorId: string; data: IPermissionGroupDto }): Promise<{ group: PermissionGroup }> {
    if (await this.permissionGroupRepository.findByName(data.name)) {
      throw new AppError("Já existe um grupo com este nome.", 409);
    }

    const group = await this.permissionGroupRepository.runInTransaction(async (manager) => {
      const created = await this.permissionGroupRepository.create(data, manager);
      await this.auditEventRepository.create({ actorId, entityType: "permission_group", entityId: created.id, action: "CREATED" }, manager);
      return created;
    });

    return { group };
  }
}
