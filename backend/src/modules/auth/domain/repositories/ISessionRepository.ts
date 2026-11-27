import type { EntityManager } from "typeorm";
import type { Session } from "../models/Session";

export interface ISessionRepository {
  create(data: Pick<Session, "tokenHash" | "userId" | "expiresAt">): Promise<Session>;
  findByTokenHash(tokenHash: string): Promise<Session | null>;
  deleteByTokenHash(tokenHash: string): Promise<void>;
  deleteByUserId(userId: string, manager?: EntityManager): Promise<void>;
  deleteExpired(): Promise<void>;
}
