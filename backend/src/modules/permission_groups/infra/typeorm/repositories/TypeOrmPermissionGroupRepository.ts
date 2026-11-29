import { type EntityManager, ILike, type Repository } from "typeorm";
import { postgresConnection } from "@/shared/infra/database/connection";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import type { IPermissionGroupDto } from "@/modules/permission_groups/application/dto/IPermissionGroupDto";
import type { IPermissionGroupRepository } from "@/modules/permission_groups/domain/repositories/IPermissionGroupRepository";
import { PermissionGroup } from "../entities/PermissionGroup";

export class TypeOrmPermissionGroupRepository implements IPermissionGroupRepository {
  private getRepository(manager?: EntityManager): Repository<PermissionGroup> {
    return (manager ?? postgresConnection.manager).getRepository(PermissionGroup);
  }

  create(data: IPermissionGroupDto, manager?: EntityManager): Promise<PermissionGroup> {
    const repository = this.getRepository(manager);
    return repository.save(repository.create(data));
  }

  async findAll({ search, active }: { search: string; active?: boolean }): Promise<(PermissionGroup & { employees: number })[]> {
    const groups = await this.getRepository().find({
      where: { name: ILike(`%${search}%`), ...(active !== undefined && { active }) },
      order: { name: "ASC" },
    });
    const counts: { groupId: string; total: number }[] = await postgresConnection.query(
      `SELECT permission_group_id AS "groupId", count(*)::int AS total FROM employees GROUP BY permission_group_id`,
    );
    const byGroup = new Map(counts.map((row) => [row.groupId, row.total]));
    return groups.map((group) => Object.assign(group, { employees: byGroup.get(group.id) ?? 0 }));
  }

  findById(id: string, manager?: EntityManager): Promise<PermissionGroup | null> {
    return this.getRepository(manager).findOneBy({ id });
  }

  findByName(name: string, manager?: EntityManager): Promise<PermissionGroup | null> {
    return this.getRepository(manager).findOneBy({ name: ILike(name) });
  }

  async countEmployees(id: string, manager?: EntityManager): Promise<number> {
    const [{ total }]: { total: number }[] = await (manager ?? postgresConnection.manager).query(
      `SELECT count(*)::int AS total FROM employees WHERE permission_group_id = $1`,
      [id],
    );
    return total;
  }

  async existsActiveManager(manager?: EntityManager): Promise<boolean> {
    const [{ exists }]: { exists: boolean }[] = await (manager ?? postgresConnection.manager).query(
      `SELECT EXISTS (
         SELECT 1 FROM employees e
           JOIN permission_groups g ON g.id = e.permission_group_id
           JOIN users u ON u.person_id = e.person_id
          WHERE e.active AND g.active AND u.active AND g.permissions ? $1
       ) AS exists`,
      [Permissions.GRUPOS_PERMISSAO_GERENCIAR],
    );
    return exists;
  }

  async lockManagers(manager: EntityManager): Promise<void> {
    await manager.query(`SELECT pg_advisory_xact_lock(hashtext('permission_group_managers'))`);
  }

  save(group: PermissionGroup, manager?: EntityManager): Promise<PermissionGroup> {
    return this.getRepository(manager).save(group);
  }

  async delete(id: string, manager?: EntityManager): Promise<void> {
    await this.getRepository(manager).delete({ id });
  }

  runInTransaction<T>(operation: (manager: EntityManager) => Promise<T>): Promise<T> {
    return postgresConnection.transaction(operation);
  }
}
