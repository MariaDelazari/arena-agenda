import nodemailer from "nodemailer";
import { env } from "@/config/envConfig";

interface IMail {
  to: string;
  subject: string;
  text: string;
}

const transport = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
    })
  : null;

export async function sendMail({ to, subject, text }: IMail): Promise<void> {
  if (!transport) {
    console.info(`[email não enviado: SMTP não configurado] Para: ${to}\nAssunto: ${subject}\n${text}`);
    return;
  }
  await transport.sendMail({ from: env.SMTP_FROM, to, subject, text });
}
