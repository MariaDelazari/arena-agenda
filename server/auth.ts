import { compare, hash } from "bcryptjs";
import { AppError, ensure } from "../domain/errors";
import type { AuthState, User } from "../lib/types";
import { audit, one, statement, toUser, type Database, type Row } from "./db";
import { atomic, guardStatement } from "./integrity";

const SESSION_SECONDS = 12 * 60 * 60;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;

export async function digest(value: string): Promise<string> {
  return [
    ...new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
    ),
  ]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
}
function cookieToken(request: Request): string | null {
  return (
    request.headers
      .get("cookie")
      ?.split(";")
      .map((v) => v.trim())
      .find((v) => v.startsWith("arena_session="))
      ?.slice(14) || null
  );
}
export async function currentUser(
  db: Database,
  request: Request,
  now: number,
): Promise<User | null> {
  const token = cookieToken(request);
  if (!token) return null;
  const row = await one(
    db,
    "SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1",
    [await digest(token), now],
  );
  return row ? toUser(row) : null;
}
export async function authState(
  db: Database,
  request: Request,
  now: number,
): Promise<AuthState> {
  return { user: await currentUser(db, request, now) };
}
export function requireAdmin(user: User): void {
  ensure(
    user.role === "ADMIN",
    "FORBIDDEN",
    "Esta operação exige permissão de administrador.",
    403,
  );
}
export async function requireUser(
  db: Database,
  request: Request,
  now: number,
): Promise<User> {
  const user = await currentUser(db, request, now);
  ensure(user, "UNAUTHENTICATED", "Entre na sua conta para continuar.", 401);
  return user;
}
export function guardWrite(request: Request): void {
  const origin = request.headers.get("origin");
  ensure(
    request.headers.get("x-arena-request") === "1" &&
      (!origin || origin === new URL(request.url).origin),
    "CSRF",
    "Origem da requisição inválida.",
    403,
  );
  ensure(
    !request.headers.get("sec-fetch-site") ||
      ["same-origin", "none"].includes(request.headers.get("sec-fetch-site")!),
    "CSRF",
    "Origem da requisição inválida.",
    403,
  );
}
function sessionCookie(request: Request, token: string, age: number): string {
  return `arena_session=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`;
}
async function newSession(
  db: Database,
  request: Request,
  userId: string,
  now: number,
  extra: D1PreparedStatement[] = [],
): Promise<string> {
  const token = [...crypto.getRandomValues(new Uint8Array(32))]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
  await db.batch([
    ...extra,
    statement(db, "DELETE FROM sessions WHERE expires_at<=? OR user_id=?", [
      now,
      userId,
    ]),
    statement(
      db,
      "INSERT INTO sessions(token_hash,user_id,expires_at,created_at) VALUES(?,?,?,?)",
      [await digest(token), userId, now + SESSION_SECONDS * 1000, now],
    ),
  ]);
  return sessionCookie(request, token, SESSION_SECONDS);
}
export async function register(
  db: Database,
  request: Request,
  data: { name: string; email: string; password: string },
  now: number,
): Promise<{ user: User; cookie: string }> {
  const email = data.email.toLowerCase();
  ensure(
    !(await one(db, "SELECT id FROM users WHERE email=?", [email])),
    "ACCOUNT_EXISTS",
    "Este email já está cadastrado. Faça login.",
    409,
  );
  const id = crypto.randomUUID();
  const passwordHash = await hash(data.password, 12);
  const cookie = await newSession(db, request, id, now, [
    statement(
      db,
      "INSERT INTO users(id,subject,email,name,password_hash,role,created_at,updated_at) VALUES(?,?,?,?,?,'USER',?,?)",
      [id, id, email, data.name, passwordHash, now, now],
    ),
    audit(db, id, "user", id, "REGISTER", now),
  ]);
  return {
    user: toUser((await one(db, "SELECT * FROM users WHERE id=?", [id]))!),
    cookie,
  };
}
export async function login(
  db: Database,
  request: Request,
  data: { email: string; password: string },
  now: number,
): Promise<{ user: User; cookie: string }> {
  const email = data.email.toLowerCase();
  const key = await digest(`login:${email}`);
  const reset = now + LOGIN_WINDOW_MS;
  const result = await statement(
    db,
    "INSERT INTO auth_attempts(key,count,resets_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN resets_at<=? THEN 1 ELSE count+1 END,resets_at=CASE WHEN resets_at<=? THEN ? ELSE resets_at END RETURNING count",
    [key, reset, now, now, reset],
  ).first<{ count: number }>();
  ensure(
    result && result.count <= MAX_LOGIN_ATTEMPTS,
    "RATE_LIMIT",
    "Muitas tentativas. Aguarde 15 minutos.",
    429,
  );
  const row = await one(db, "SELECT * FROM users WHERE email=?", [email]);
  if (
    !row ||
    !row.active ||
    !(await compare(data.password, String(row.password_hash)))
  )
    throw new AppError(
      "INVALID_CREDENTIALS",
      "Email ou senha inválidos, ou conta inativa.",
      401,
    );
  const cookie = await newSession(db, request, String(row.id), now, [
    statement(db, "DELETE FROM auth_attempts WHERE key=?", [key]),
  ]);
  return { user: toUser(row), cookie };
}
export async function logout(db: Database, request: Request): Promise<string> {
  const token = cookieToken(request);
  if (token)
    await statement(db, "DELETE FROM sessions WHERE token_hash=?", [
      await digest(token),
    ]).run();
  return sessionCookie(request, "", 0);
}
export async function changePassword(
  db: Database,
  user: User,
  data: { currentPassword: string; password: string },
  now: number,
): Promise<void> {
  const row = await one<Row>(db, "SELECT password_hash FROM users WHERE id=?", [
    user.id,
  ]);
  ensure(
    row && (await compare(data.currentPassword, String(row.password_hash))),
    "INVALID_CREDENTIALS",
    "A senha atual está incorreta.",
    401,
  );
  const guardId = crypto.randomUUID();
  await atomic(
    db,
    [
      guardStatement(
        db,
        guardId,
        "EXISTS(SELECT 1 FROM users WHERE id=? AND version=?)",
        [user.id, user.version],
      ),
      statement(
        db,
        "UPDATE users SET password_hash=?,updated_at=?,version=CASE WHEN version=? THEN version+1 ELSE -1 END WHERE id=?",
        [await hash(data.password, 12), now, user.version, user.id],
      ),
      statement(db, "DELETE FROM sessions WHERE user_id=?", [user.id]),
      audit(db, user.id, "user", user.id, "PASSWORD_CHANGED", now),
    ],
    [guardId],
    new AppError(
      "STALE_VERSION",
      "O perfil mudou. Atualize antes de alterar a senha.",
      409,
    ),
  );
}
