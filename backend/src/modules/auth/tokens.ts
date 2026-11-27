import { createHash, randomUUID } from "node:crypto";
import type { CookieOptions, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";

const ACCESS_SECONDS = 15 * 60;
export const REFRESH_SECONDS = 7 * 24 * 60 * 60;

type TokenType = "access" | "refresh";
type TokenPayload = { sub: string; typ: TokenType };

const cookie = (path: string, seconds: number): CookieOptions => ({
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: "strict",
  path,
  maxAge: seconds * 1000,
});

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";
const accessCookie = cookie("/api", ACCESS_SECONDS);
const refreshCookie = cookie("/api/auth", REFRESH_SECONDS);

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function sign(userId: string, typ: TokenType, seconds: number): string {
  // jwtid torna cada refresh token único, mesmo se emitido no mesmo segundo.
  return jwt.sign({ typ }, env.JWT_SECRET, { subject: userId, expiresIn: seconds, jwtid: randomUUID() });
}

/** Retorna o id do usuário, ou null se o token for inválido, expirado ou de outro tipo. */
export function verifyToken(token: string | undefined, typ: TokenType): string | null {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    return payload.typ === typ ? payload.sub : null;
  } catch {
    return null;
  }
}

export function createTokens(userId: string) {
  return {
    accessToken: sign(userId, "access", ACCESS_SECONDS),
    refreshToken: sign(userId, "refresh", REFRESH_SECONDS),
  };
}

export function setAuthCookies(response: Response, tokens: { accessToken: string; refreshToken: string }) {
  response.cookie(ACCESS_COOKIE, tokens.accessToken, accessCookie);
  response.cookie(REFRESH_COOKIE, tokens.refreshToken, refreshCookie);
}

export function clearAuthCookies(response: Response) {
  const { maxAge: _a, ...access } = accessCookie;
  const { maxAge: _r, ...refresh } = refreshCookie;
  response.clearCookie(ACCESS_COOKIE, access);
  response.clearCookie(REFRESH_COOKIE, refresh);
}
