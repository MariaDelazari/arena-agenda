import type { EntityManager } from "typeorm";
import type { PasswordReset } from "../models/PasswordReset";

export interface IPasswordResetRepository {
  create(data: Pick<PasswordReset, "tokenHash" | "userId" | "expiresAt">): Promise<void>;
  findValid(tokenHash: string, manager: EntityManager): Promise<PasswordReset | null>;
  existsCreatedAfter(userId: string, date: Date): Promise<boolean>;
  markUsed(tokenHash: string, manager: EntityManager): Promise<void>;
  deleteByUserId(userId: string, manager?: EntityManager): Promise<void>;
}
