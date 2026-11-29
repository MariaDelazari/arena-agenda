import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { IPermissionGroupRepository } from "@/modules/permission_groups/domain/repositories/IPermissionGroupRepository";

export class DeletePermissionGroupService {
  constructor(
    private readonly permissionGroupRepository: IPermissionGroupRepository,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ actorId, id }: { actorId: string; id: string }): Promise<void> {
    await this.permissionGroupRepository.runInTransaction(async (manager) => {
      const group = await this.permissionGroupRepository.findById(id, manager);
      if (!group) throw new AppError("Grupo de permissão não encontrado.", 404);
      if (await this.permissionGroupRepository.countEmployees(id, manager)) {
        throw new AppError("Há funcionários neste grupo. Mude-os de grupo ou inative o grupo.", 409);
      }
      await this.permissionGroupRepository.delete(id, manager);
      await this.auditEventRepository.create(
        { actorId, entityType: "permission_group", entityId: id, action: "DELETED", details: { name: group.name } },
        manager,
      );
    });
  }
}
