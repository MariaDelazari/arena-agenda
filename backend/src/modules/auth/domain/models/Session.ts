/** Refresh token ativo. Somente o hash SHA-256 do token é armazenado. */
export class Session {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
}
