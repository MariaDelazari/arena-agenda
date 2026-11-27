import { compare, hash } from "bcrypt";
import { LessThan } from "typeorm";
import { ensure } from "../../../shared/errors/AppError";
import { AppDataSource } from "../../../shared/infra/database/dataSource";
import { audit } from "../../audit/audit";
import { User } from "../../users/entities/User";
import { Session } from "../entities/Session";
import { createTokens, hashToken, REFRESH_SECONDS, verifyToken } from "../tokens";

const BCRYPT_COST = 12;

type Tokens = ReturnType<typeof createTokens>;

export class AuthService {
  private readonly users = AppDataSource.getRepository(User);
  private readonly sessions = AppDataSource.getRepository(Session);

  async register(data: { name: string; email: string; password: string }): Promise<{ user: User; tokens: Tokens }> {
    const email = data.email.toLowerCase();
    ensure(!(await this.users.existsBy({ email })), "ACCOUNT_EXISTS", "Este email já está cadastrado. Faça login.", 409);
    const passwordHash = await hash(data.password, BCRYPT_COST);
    const user = await AppDataSource.transaction(async (manager) => {
      const created = await manager.save(manager.create(User, { name: data.name, email, passwordHash, role: "USER" }));
      await audit(manager, created.id, "user", created.id, "REGISTER");
      return created;
    });
    return { user, tokens: await this.openSession(user.id) };
  }

  async login(data: { email: string; password: string }): Promise<{ user: User; tokens: Tokens }> {
    const user = await this.users
      .createQueryBuilder("user")
      .addSelect("user.passwordHash")
      .where("user.email = :email", { email: data.email.toLowerCase() })
      .getOne();
    const valid = user?.active && (await compare(data.password, user.passwordHash));
    ensure(valid, "INVALID_CREDENTIALS", "Email ou senha inválidos, ou conta inativa.", 401);
    return { user, tokens: await this.openSession(user.id) };
  }

  /** Troca um refresh token válido por um novo par de tokens (rotação). */
  async refresh(refreshToken: string | undefined): Promise<{ user: User; tokens: Tokens }> {
    const userId = verifyToken(refreshToken, "refresh");
    const session = userId ? await this.sessions.findOneBy({ tokenHash: hashToken(refreshToken!), userId }) : null;
    ensure(session && session.expiresAt > new Date(), "UNAUTHENTICATED", "Sessão expirada. Entre novamente.", 401);
    await this.sessions.delete({ tokenHash: session.tokenHash });
    const user = await this.users.findOneBy({ id: session.userId, active: true });
    ensure(user, "UNAUTHENTICATED", "Sessão expirada. Entre novamente.", 401);
    return { user, tokens: await this.openSession(user.id) };
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (refreshToken) await this.sessions.delete({ tokenHash: hashToken(refreshToken) });
  }

  /** Altera a senha e encerra todas as sessões do usuário. */
  async changePassword(userId: string, data: { currentPassword: string; password: string }): Promise<void> {
    const user = await this.users
      .createQueryBuilder("user")
      .addSelect("user.passwordHash")
      .where("user.id = :userId", { userId })
      .getOneOrFail();
    ensure(await compare(data.currentPassword, user.passwordHash), "INVALID_CREDENTIALS", "A senha atual está incorreta.", 401);
    const passwordHash = await hash(data.password, BCRYPT_COST);
    await AppDataSource.transaction(async (manager) => {
      await manager.update(User, userId, { passwordHash });
      await manager.delete(Session, { userId });
      await audit(manager, userId, "user", userId, "PASSWORD_CHANGED");
    });
  }

  private async openSession(userId: string): Promise<Tokens> {
    const tokens = createTokens(userId);
    await this.sessions.delete({ expiresAt: LessThan(new Date()) });
    await this.sessions.insert({
      tokenHash: hashToken(tokens.refreshToken),
      userId,
      expiresAt: new Date(Date.now() + REFRESH_SECONDS * 1000),
    });
    return tokens;
  }
}
