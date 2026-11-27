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
  JWT_SECRET: z.string().min(32, "Use um JWT_SECRET com pelo menos 32 caracteres."),
  CORS: z.string().default("http://localhost:5173"),
  COOKIE_SECURE: flag,
});

const _env = zodSchema.safeParse(process.env);

if (!_env.success) {
  console.error("Variáveis de ambiente inválidas:", z.flattenError(_env.error).fieldErrors);
  throw new Error("Variáveis de ambiente inválidas.");
}

export const env = _env.data;

// Datas e horários dos ginásios são locais deste fuso (o artigo trata de um único município).
process.env.TZ = env.TZ;
