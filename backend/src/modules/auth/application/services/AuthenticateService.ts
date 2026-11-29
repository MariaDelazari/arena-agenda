import bcrypt from "bcrypt";
import { AppError } from "@/shared/errors/AppError";
import type { User } from "@/modules/users/domain/models/User";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import type { ITokens } from "@/modules/auth/domain/utils/tokens";
import type { CreateSessionService } from "./CreateSessionService";
import { ClientStatus } from "@/modules/clients/domain/enums/ClientStatus";
import type { IClientRepository } from "@/modules/clients/domain/repositories/IClientRepository";

interface IRequest {
  email: string;
  password: string;
}

export class AuthenticateService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly createSessionService: CreateSessionService,
    private readonly clientRepository: IClientRepository,
  ) {}

  async execute({ email, password }: IRequest): Promise<{ user: User; tokens: ITokens }> {
    const user = await this.userRepository.findByEmail(email.toLowerCase());

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new AppError("Email ou senha inválidos, ou conta inativa.", 401);
    }

    if (!user.active) {
      const client = await this.clientRepository.findByPersonId(user.personId);
      if (client?.status === ClientStatus.PENDING) throw new AppError("Seu cadastro está aguardando aprovação da administração.", 403);
      if (client?.status === ClientStatus.REJECTED) throw new AppError("Seu cadastro não foi aprovado. Procure a administração do ginásio.", 403);
      throw new AppError("Email ou senha inválidos, ou conta inativa.", 401);
    }

    return { user, tokens: await this.createSessionService.execute({ userId: user.id }) };
  }
}
