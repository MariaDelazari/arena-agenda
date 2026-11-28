import type { CookieOptions, Response } from "express";
import { env } from "../../../../config/envConfig";
import { jwtConfig } from "../../../../config/jwtConfig";
import type { ITokens } from "../../domain/utils/tokens";

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

const options = (path: string): CookieOptions => ({ httpOnly: true, secure: env.COOKIE_SECURE, sameSite: "strict", path });

const accessOptions = options("/api");
const refreshOptions = options("/api/auth");

export function setAuthCookies(response: Response, { accessToken, refreshToken }: ITokens) {
  response.cookie(ACCESS_COOKIE, accessToken, { ...accessOptions, maxAge: jwtConfig.accessExpiresInSeconds * 1000 });
  response.cookie(REFRESH_COOKIE, refreshToken, { ...refreshOptions, maxAge: jwtConfig.refreshExpiresInSeconds * 1000 });
}

export function clearAuthCookies(response: Response) {
  response.clearCookie(ACCESS_COOKIE, accessOptions);
  response.clearCookie(REFRESH_COOKIE, refreshOptions);
}
