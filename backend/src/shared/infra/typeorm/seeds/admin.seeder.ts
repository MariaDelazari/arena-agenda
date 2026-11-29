import bcrypt from "bcrypt";
import type { DataSource } from "typeorm";
import { Employee } from "@/modules/employees/infra/typeorm/entities/Employee";
import { Person } from "@/modules/people/infra/typeorm/entities/Person";
import { ALL_PERMISSIONS } from "@/modules/permission_groups/domain/enums/Permissions";
import { PermissionGroup } from "@/modules/permission_groups/infra/typeorm/entities/PermissionGroup";
import { User } from "@/modules/users/infra/typeorm/entities/User";

export const SEED_ADMIN = {
  name: "Administrador",
  email: "admin@example.com",
  password: "123456",
} as const;

const ADMIN_GROUP = "Administrador";

async function adminGroup(dataSource: DataSource): Promise<PermissionGroup> {
  const groups = dataSource.getRepository(PermissionGroup);
  const group = await groups.findOneBy({ name: ADMIN_GROUP });
  if (!group) return groups.save(groups.create({ name: ADMIN_GROUP, description: "Acesso completo ao sistema.", permissions: ALL_PERMISSIONS }));

  const missing = ALL_PERMISSIONS.filter((permission) => !group.permissions.includes(permission));
  return missing.length ? groups.save(Object.assign(group, { permissions: [...group.permissions, ...missing] })) : group;
}

export async function adminSeeder(dataSource: DataSource): Promise<User> {
  const group = await adminGroup(dataSource);
  const users = dataSource.getRepository(User);
  const existing = await users.findOneBy({ email: SEED_ADMIN.email });
  if (existing) return existing;

  const person = await dataSource.getRepository(Person).save({ name: SEED_ADMIN.name, email: SEED_ADMIN.email });
  const { id } = await users.save(
    users.create({ personId: person.id, email: SEED_ADMIN.email, passwordHash: await bcrypt.hash(SEED_ADMIN.password, 10) }),
  );
  await dataSource.getRepository(Employee).save({ personId: person.id, permissionGroupId: group.id });
  return (await users.findOneBy({ id }))!;
}
