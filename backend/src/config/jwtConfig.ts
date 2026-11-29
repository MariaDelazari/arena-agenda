import { randomBytes } from "node:crypto";
import { env } from "./envConfig";

if (!env.JWT_SECRET) {
  console.warn("JWT_SECRET não definido: usando um segredo temporário. As sessões serão encerradas quando a API reiniciar.");
}

export const jwtConfig = {
  secret: env.JWT_SECRET || randomBytes(48).toString("hex"),
  accessExpiresInSeconds: 7 * 24 * 60 * 60,
  refreshExpiresInSeconds: 7 * 24 * 60 * 60,
};
