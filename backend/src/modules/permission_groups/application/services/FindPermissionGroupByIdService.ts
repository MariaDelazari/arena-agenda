import { AppError } from "@/shared/errors/AppError";
import type { PermissionGroup } from "@/modules/permission_groups/domain/models/PermissionGroup";
import type { IPermissionGroupRepository } from "@/modules/permission_groups/domain/repositories/IPermissionGroupRepository";

export class FindPermissionGroupByIdService {
  constructor(private readonly permissionGroupRepository: IPermissionGroupRepository) {}

  async execute({ id }: { id: string }): Promise<{ group: PermissionGroup }> {
    const group = await this.permissionGroupRepository.findById(id);
    if (!group) throw new AppError("Grupo de permissão não encontrado.", 404);
    return { group };
  }
}
