import { env } from "./envConfig";

export const jwtConfig = {
  secret: env.JWT_SECRET,
  accessExpiresInSeconds: 15 * 60,
  refreshExpiresInSeconds: 7 * 24 * 60 * 60,
};
