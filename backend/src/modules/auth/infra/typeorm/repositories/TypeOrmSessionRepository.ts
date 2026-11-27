import { type EntityManager, LessThanOrEqual } from "typeorm";
import { postgresConnection } from "../../../../../shared/infra/database/connection";
import type { ISessionRepository } from "../../../domain/repositories/ISessionRepository";
import { Session } from "../entities/Session";

export class TypeOrmSessionRepository implements ISessionRepository {
  private readonly repository = postgresConnection.getRepository(Session);

  create(data: Pick<Session, "tokenHash" | "userId" | "expiresAt">): Promise<Session> {
    return this.repository.save(this.repository.create(data));
  }

  findByTokenHash(tokenHash: string): Promise<Session | null> {
    return this.repository.findOneBy({ tokenHash });
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    await this.repository.delete({ tokenHash });
  }

  async deleteByUserId(userId: string, manager?: EntityManager): Promise<void> {
    await (manager ?? postgresConnection.manager).delete(Session, { userId });
  }

  async deleteExpired(): Promise<void> {
    await this.repository.delete({ expiresAt: LessThanOrEqual(new Date()) });
  }
}
