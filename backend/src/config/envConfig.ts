import "dotenv/config";
import z from "zod";

const flag = z
  .enum(["true", "false"])
  .default("true")
  .transform((value) => value === "true");

const zodSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  PORT: z.coerce.number().int().default(3333),
  TZ: z.string().default("America/Sao_Paulo"),
  POSTGRES_HOST: z.string().default("localhost"),
  POSTGRES_PORT: z.coerce.number().int().default(5432),
  POSTGRES_USER: z.string(),
  POSTGRES_PASSWORD: z.string(),
  POSTGRES_DB: z.string(),
  JWT_SECRET: z.union([z.literal(""), z.string().min(32, "Use um JWT_SECRET com pelo menos 32 caracteres.")]).default(""),
  CORS: z.string().default("http://localhost:5173"),
  COOKIE_SECURE: flag,
  APP_URL: z.url().default("http://localhost:8081"),
  SMTP_HOST: z.string().default(""),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_SECURE: z.enum(["true", "false"]).default("false").transform((value) => value === "true"),
  SMTP_USER: z.string().default(""),
  SMTP_PASSWORD: z.string().default(""),
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(1),
  ADMIN_PASSWORD: z.string().default(""),
  SMTP_FROM: z.string().default("Arena Fácil <nao-responda@arenafacil.local>"),
});

const _env = zodSchema.safeParse(process.env);

if (!_env.success) {
  console.error("Variáveis de ambiente inválidas:", z.flattenError(_env.error).fieldErrors);
  throw new Error("Variáveis de ambiente inválidas.");
}

export const env = _env.data;

process.env.TZ = env.TZ;
