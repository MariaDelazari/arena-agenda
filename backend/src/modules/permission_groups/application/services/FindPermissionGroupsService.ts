import type { IPermissionGroupRepository } from "@/modules/permission_groups/domain/repositories/IPermissionGroupRepository";

export class FindPermissionGroupsService {
  constructor(private readonly permissionGroupRepository: IPermissionGroupRepository) {}

  async execute(filter: { search: string; active?: boolean }) {
    return { groups: await this.permissionGroupRepository.findAll(filter) };
  }
}
