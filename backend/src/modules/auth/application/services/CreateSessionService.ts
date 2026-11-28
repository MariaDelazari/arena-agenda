import { jwtConfig } from "../../../../config/jwtConfig";
import type { ISessionRepository } from "../../domain/repositories/ISessionRepository";
import { createTokens, hashToken, type ITokens } from "../../domain/utils/tokens";

export class CreateSessionService {
  constructor(private readonly sessionRepository: ISessionRepository) {}

  async execute({ userId }: { userId: string }): Promise<ITokens> {
    const tokens = createTokens(userId);

    await this.sessionRepository.deleteExpired();
    await this.sessionRepository.create({
      tokenHash: hashToken(tokens.refreshToken),
      userId,
      expiresAt: new Date(Date.now() + jwtConfig.refreshExpiresInSeconds * 1000),
    });

    return tokens;
  }
}
