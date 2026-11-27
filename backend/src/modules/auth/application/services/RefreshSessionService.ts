import { AppError } from "../../../../shared/errors/AppError";
import type { User } from "../../../users/domain/models/User";
import type { IUserRepository } from "../../../users/domain/repositories/IUserRepository";
import type { ISessionRepository } from "../../domain/repositories/ISessionRepository";
import { hashToken, type ITokens, verifyToken } from "../../domain/utils/tokens";
import type { CreateSessionService } from "./CreateSessionService";

interface IDependencies {
  userRepository: IUserRepository;
  sessionRepository: ISessionRepository;
  createSessionService: CreateSessionService;
}

/** Troca um refresh token válido por um novo par (rotação): o token usado deixa de valer. */
export class RefreshSessionService {
  constructor(private readonly deps: IDependencies) {}

  async execute({ refreshToken }: { refreshToken?: string }): Promise<{ user: User; tokens: ITokens }> {
    const { userRepository, sessionRepository, createSessionService } = this.deps;
    const expired = new AppError("Sessão expirada. Entre novamente.", 401);

    const userId = verifyToken(refreshToken, "refresh");
    if (!userId) throw expired;

    const tokenHash = hashToken(refreshToken!);
    const session = await sessionRepository.findByTokenHash(tokenHash);
    if (!session || session.userId !== userId || session.expiresAt <= new Date()) throw expired;

    await sessionRepository.deleteByTokenHash(tokenHash);

    const user = await userRepository.findById(userId);
    if (!user?.active) throw expired;

    return { user, tokens: await createSessionService.execute({ userId }) };
  }
}
