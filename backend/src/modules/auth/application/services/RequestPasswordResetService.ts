import { randomBytes } from "node:crypto";
import { env } from "@/config/envConfig";
import type { IPasswordResetRepository } from "@/modules/auth/domain/repositories/IPasswordResetRepository";
import { hashToken } from "@/modules/auth/domain/utils/tokens";
import type { IUserRepository } from "@/modules/users/domain/repositories/IUserRepository";
import { sendMail } from "@/shared/infra/mail/mailer";

const VALID_MINUTES = 30;
const RESEND_INTERVAL_MS = 2 * 60_000;

export class RequestPasswordResetService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordResetRepository: IPasswordResetRepository,
  ) {}

  async execute({ email }: { email: string }): Promise<void> {
    const user = await this.userRepository.findByEmail(email.trim().toLowerCase());
    if (!user?.active) return;
    if (await this.passwordResetRepository.existsCreatedAfter(user.id, new Date(Date.now() - RESEND_INTERVAL_MS))) return;

    await this.passwordResetRepository.deleteByUserId(user.id);
    const token = randomBytes(32).toString("hex");
    await this.passwordResetRepository.create({
      tokenHash: hashToken(token),
      userId: user.id,
      expiresAt: new Date(Date.now() + VALID_MINUTES * 60_000),
    });

    const link = `${env.APP_URL}/redefinir-senha?token=${token}`;
    await sendMail({
      to: user.email,
      subject: "Redefinição de senha — Arena Fácil",
      text: `Olá, ${user.person.name}.\n\nPara criar uma nova senha, acesse o link abaixo. Ele vale por ${VALID_MINUTES} minutos e só pode ser usado uma vez.\n\n${link}\n\nSe você não pediu a redefinição, ignore este email.`,
    });
  }
}
