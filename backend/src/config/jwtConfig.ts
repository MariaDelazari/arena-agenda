import { env } from "./envConfig";

export const jwtConfig = {
  secret: env.JWT_SECRET,
  /** Token de acesso: curto, enviado em toda requisição autenticada. */
  accessExpiresInSeconds: 15 * 60,
  /** Refresh token: renova o acesso sem pedir as credenciais novamente. */
  refreshExpiresInSeconds: 7 * 24 * 60 * 60,
};
