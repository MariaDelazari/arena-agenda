import bcrypt from "bcrypt";
import type { DataSource } from "typeorm";
import { Role } from "../../../../modules/users/domain/enums/Role";
import { User } from "../../../../modules/users/infra/typeorm/entities/User";

export const SEED_ADMIN = {
  name: "Administrador",
  email: "admin@example.com",
  password: "Admin@123",
} as const;

/** Garante o administrador inicial. */
export async function adminSeeder(dataSource: DataSource): Promise<User> {
  const users = dataSource.getRepository(User);
  const existing = await users.findOneBy({ email: SEED_ADMIN.email });
  if (existing) return existing;

  return users.save(
    users.create({
      name: SEED_ADMIN.name,
      email: SEED_ADMIN.email,
      role: Role.ADMIN,
      passwordHash: await bcrypt.hash(SEED_ADMIN.password, 10),
    }),
  );
}
