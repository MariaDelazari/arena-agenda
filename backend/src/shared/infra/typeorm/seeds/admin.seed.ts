import { hash } from "bcrypt";
import type { DataSource } from "typeorm";
import { User } from "../../../../modules/users/entities/User";

export const SEED_ADMIN = {
  name: "Administrador",
  email: "admin@example.com",
  password: "123456",
} as const;

/** Garante que exista o administrador inicial. */
export async function seedAdmin(dataSource: DataSource): Promise<void> {
  const users = dataSource.getRepository(User);
  if (await users.existsBy({ email: SEED_ADMIN.email })) return;
  await users.save(
    users.create({
      name: SEED_ADMIN.name,
      email: SEED_ADMIN.email,
      role: "ADMIN",
      passwordHash: await hash(SEED_ADMIN.password, 12),
    }),
  );
}
