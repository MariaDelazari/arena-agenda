import bcrypt from "bcrypt";
import { AppError } from "@/shared/errors/AppError";
import type { User } from "@/modules/users/domain/models/User";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import type { ITokens } from "@/modules/auth/domain/utils/tokens";
import type { CreateSessionService } from "./CreateSessionService";

interface IRequest {
  email: string;
  password: string;
}

export class AuthenticateService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly createSessionService: CreateSessionService,
  ) {}

  async execute({ email, password }: IRequest): Promise<{ user: User; tokens: ITokens }> {
    const user = await this.userRepository.findByEmail(email.toLowerCase());

    if (!user || !(await bcrypt.compare(password, user.passwordHash)) || !user.active) {
      throw new AppError("Email ou senha inválidos, ou conta inativa.", 401);
    }

    return { user, tokens: await this.createSessionService.execute({ userId: user.id }) };
  }
}
