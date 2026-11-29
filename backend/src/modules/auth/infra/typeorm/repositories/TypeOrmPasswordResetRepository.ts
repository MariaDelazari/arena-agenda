import { type EntityManager, IsNull, MoreThan, type Repository } from "typeorm";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { PasswordReset as PasswordResetModel } from "@/modules/auth/domain/models/PasswordReset";
import type { IPasswordResetRepository } from "@/modules/auth/domain/repositories/IPasswordResetRepository";
import { PasswordReset } from "../entities/PasswordReset";

export class TypeOrmPasswordResetRepository implements IPasswordResetRepository {
  private getRepository(manager?: EntityManager): Repository<PasswordReset> {
    return (manager ?? postgresConnection.manager).getRepository(PasswordReset);
  }

  async create(data: Pick<PasswordResetModel, "tokenHash" | "userId" | "expiresAt">): Promise<void> {
    await this.getRepository().insert(data);
  }

  findValid(tokenHash: string, manager: EntityManager): Promise<PasswordReset | null> {
    return this.getRepository(manager).findOne({
      where: { tokenHash, usedAt: IsNull(), expiresAt: MoreThan(new Date()) },
      lock: { mode: "pessimistic_write" },
    });
  }

  existsCreatedAfter(userId: string, date: Date): Promise<boolean> {
    return this.getRepository().existsBy({ userId, createdAt: MoreThan(date) });
  }

  async markUsed(tokenHash: string, manager: EntityManager): Promise<void> {
    await this.getRepository(manager).update({ tokenHash }, { usedAt: new Date() });
  }

  async deleteByUserId(userId: string, manager?: EntityManager): Promise<void> {
    await this.getRepository(manager).delete({ userId });
  }
}
