import { createHash, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { jwtConfig } from "@/config/jwtConfig";

export type TokenType = "access" | "refresh";

export interface ITokens {
  accessToken: string;
  refreshToken: string;
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function sign(userId: string, typ: TokenType, expiresIn: number): string {
  return jwt.sign({ typ, ims: Date.now() }, jwtConfig.secret, { subject: userId, expiresIn, jwtid: randomUUID() });
}

export function createTokens(userId: string): ITokens {
  return {
    accessToken: sign(userId, "access", jwtConfig.accessExpiresInSeconds),
    refreshToken: sign(userId, "refresh", jwtConfig.refreshExpiresInSeconds),
  };
}

export function verifyToken(token: string | undefined, typ: TokenType): { userId: string; issuedAt: number } | null {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, jwtConfig.secret) as jwt.JwtPayload;
    return payload.typ === typ && payload.sub ? { userId: payload.sub, issuedAt: Number(payload.ims ?? (payload.iat ?? 0) * 1000) } : null;
  } catch {
    return null;
  }
}
