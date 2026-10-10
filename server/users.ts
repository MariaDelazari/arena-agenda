import { AppError, ensure } from "../domain/errors";
import type { User } from "../lib/types";
import { requireAdmin } from "./auth";
import { atomic, guardStatement } from "./integrity";
import {
  all,
  audit,
  one,
  statement,
  toUser,
  type Database,
  type Row,
} from "./db";
export async function updateProfile(
  db: Database,
  user: User,
  data: { name: string; phone: string; version: number },
  now: number,
): Promise<User> {
  const guardId = crypto.randomUUID();
  const results = await atomic<Row>(
    db,
    [
      guardStatement(
        db,
        guardId,
        "EXISTS(SELECT 1 FROM users WHERE id=? AND version=?)",
        [user.id, data.version],
      ),
      statement(
        db,
        "UPDATE users SET name=?,phone=?,updated_at=?,version=CASE WHEN version=? THEN version+1 ELSE -1 END WHERE id=? RETURNING *",
        [data.name, data.phone, now, data.version, user.id],
      ),
      audit(db, user.id, "user", user.id, "PROFILE_UPDATED", now),
    ],
    [guardId],
    new AppError(
      "STALE_VERSION",
      "O perfil foi alterado. Atualize a página.",
      409,
    ),
  );
  return toUser(results[1].results[0]);
}
export async function listUsers(
  db: Database,
  user: User,
  q: string,
): Promise<User[]> {
  requireAdmin(user);
  return (
    await all(
      db,
      "SELECT * FROM users WHERE name LIKE ? OR email LIKE ? ORDER BY name LIMIT 500",
      [`%${q}%`, `%${q}%`],
    )
  ).map(toUser);
}
export async function updateUser(
  db: Database,
  user: User,
  id: string,
  data: { role: User["role"]; active: boolean; version: number },
  now: number,
): Promise<User> {
  requireAdmin(user);
  ensure(
    await one(db, "SELECT id FROM users WHERE id=?", [id]),
    "NOT_FOUND",
    "Usuário não encontrado.",
    404,
  );
  ensure(
    id !== user.id || (data.role === "ADMIN" && data.active),
    "OWN_ADMIN",
    "Você não pode remover seu próprio acesso administrativo.",
    409,
  );
  const guardId = crypto.randomUUID();
  const finalGuardId = crypto.randomUUID();
  const results = await atomic<Row>(
    db,
    [
      guardStatement(
        db,
        guardId,
        "EXISTS(SELECT 1 FROM users WHERE id=? AND version=?)",
        [id, data.version],
      ),
      statement(
        db,
        "UPDATE users SET role=?,active=?,updated_at=?,version=CASE WHEN version=? THEN version+1 ELSE -1 END WHERE id=? RETURNING *",
        [data.role, Number(data.active), now, data.version, id],
      ),
      statement(db, "DELETE FROM sessions WHERE user_id=?", [id]),
      audit(db, user.id, "user", id, "ACCESS_UPDATED", now, {
        role: data.role,
        active: data.active,
      }),
      guardStatement(
        db,
        finalGuardId,
        "(?=1 OR NOT EXISTS(SELECT 1 FROM entries WHERE user_id=? AND status='CONFIRMED' AND start_epoch>CAST(strftime('%s','now') AS INTEGER))) AND EXISTS(SELECT 1 FROM users WHERE role='ADMIN' AND active=1)",
        [Number(data.active), id],
      ),
    ],
    [guardId, finalGuardId],
    new AppError(
      "ACCESS_CONFLICT",
      "A alteração deixaria a operação sem administrador ou inativaria uma pessoa com reservas futuras.",
      409,
    ),
  );
  return toUser(results[1].results[0]);
}
