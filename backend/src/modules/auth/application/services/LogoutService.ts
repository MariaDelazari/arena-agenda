import type { ISessionRepository } from "@/modules/auth/domain/repositories/ISessionRepository";
import { hashToken } from "@/modules/auth/domain/utils/tokens";

export class LogoutService {
  constructor(private readonly sessionRepository: ISessionRepository) {}

  async execute({ refreshToken }: { refreshToken?: string }): Promise<void> {
    if (refreshToken) await this.sessionRepository.deleteByTokenHash(hashToken(refreshToken));
  }
}
