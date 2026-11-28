import type { NextFunction, Request, Response } from "express";

const MAXIMO_TENTATIVAS = 20;
const JANELA_MS = 5 * 60_000;

const tentativas = new Map<string, { falhas: number; liberaEm: number }>();

function removerExpiradas(agora: number) {
  for (const [chave, registro] of tentativas) {
    if (registro.liberaEm <= agora) tentativas.delete(chave);
  }
}

export function loginRateLimit(request: Request, response: Response, next: NextFunction) {
  const agora = Date.now();
  removerExpiradas(agora);

  const chave = String(request.body?.email ?? "").trim().toLowerCase();
  const registro = tentativas.get(chave);

  if (registro && registro.falhas >= MAXIMO_TENTATIVAS) {
    const minutos = Math.ceil((registro.liberaEm - agora) / 60_000);
    return response
      .status(429)
      .json({ status: "error", message: `Muitas tentativas de login. Tente novamente em ${minutos} minuto(s).` });
  }

  response.on("finish", () => {
    if (response.statusCode === 200) {
      tentativas.delete(chave);
    } else if (response.statusCode === 401) {
      const atual = tentativas.get(chave) ?? { falhas: 0, liberaEm: agora + JANELA_MS };
      tentativas.set(chave, { ...atual, falhas: atual.falhas + 1 });
    }
  });

  return next();
}
