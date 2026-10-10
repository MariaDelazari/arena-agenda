import { hash } from "bcryptjs";
import { audit, one, statement, type Database } from "../server/db";

export const SEED_ADMIN = {
  name: "Administrador",
  email: "admin@example.com",
  password: "123456",
} as const;

const findAdmin = (db: Database) =>
  one(db, "SELECT id FROM users WHERE email=?", [SEED_ADMIN.email]);

export async function seedAdmin(db: Database, now = Date.now()): Promise<void> {
  if (await findAdmin(db)) return;
  const id = crypto.randomUUID();
  try {
    await db.batch([
      statement(
        db,
        "INSERT INTO users(id,subject,email,name,password_hash,role,created_at,updated_at) VALUES(?,?,?,?,?,'ADMIN',?,?)",
        [
          id,
          id,
          SEED_ADMIN.email,
          SEED_ADMIN.name,
          await hash(SEED_ADMIN.password, 12),
          now,
          now,
        ],
      ),
      audit(db, id, "user", id, "SEED_ADMIN", now),
    ]);
  } catch (error) {
    // Another request may have created the admin concurrently.
    if (!(await findAdmin(db))) throw error;
  }
}
