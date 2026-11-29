import { AppError } from "@/shared/errors/AppError";
import type { IAuditEventRepository } from "@/modules/audit/domain/repositories/IAuditEventRepository";
import type { PermissionGroup } from "@/modules/permission_groups/domain/models/PermissionGroup";
import type { IPermissionGroupRepository } from "@/modules/permission_groups/domain/repositories/IPermissionGroupRepository";
import type { IPermissionGroupDto } from "../dto/IPermissionGroupDto";

export class UpdatePermissionGroupService {
  constructor(
    private readonly permissionGroupRepository: IPermissionGroupRepository,
    private readonly auditEventRepository: IAuditEventRepository,
  ) {}

  async execute({ actorId, id, data }: { actorId: string; id: string; data: IPermissionGroupDto }): Promise<{ group: PermissionGroup }> {
    const { permissionGroupRepository, auditEventRepository } = this;

    const group = await permissionGroupRepository.runInTransaction(async (manager) => {
      await permissionGroupRepository.lockManagers(manager);
      const current = await permissionGroupRepository.findById(id, manager);
      if (!current) throw new AppError("Grupo de permissão não encontrado.", 404);

      const sameName = await permissionGroupRepository.findByName(data.name, manager);
      if (sameName && sameName.id !== id) throw new AppError("Já existe um grupo com este nome.", 409);

      const saved = await permissionGroupRepository.save(Object.assign(current, data), manager);
      if (!(await permissionGroupRepository.existsActiveManager(manager))) {
        throw new AppError("É necessário manter ao menos um funcionário ativo que gerencie grupos de permissão.", 409);
      }

      await auditEventRepository.create({ actorId, entityType: "permission_group", entityId: id, action: "UPDATED" }, manager);
      return saved;
    });

    return { group };
  }
}
