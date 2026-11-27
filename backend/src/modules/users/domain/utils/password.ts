import { AppError } from "../../../../shared/errors/AppError";

export const SENHA_TAMANHO_MINIMO = 8;
/** O bcrypt considera somente os primeiros 72 bytes da senha. */
export const SENHA_BYTES_MAXIMO = 72;

const REGRAS_SENHA: { teste: RegExp; mensagem: string }[] = [
  { teste: /\p{Lu}/u, mensagem: "A senha deve conter ao menos uma letra maiúscula." },
  { teste: /\p{Ll}/u, mensagem: "A senha deve conter ao menos uma letra minúscula." },
  { teste: /[^\p{L}\p{N}\s]/u, mensagem: "A senha deve conter ao menos um caractere especial." },
];

export function validarRegrasSenha(senha: string): string[] {
  const erros: string[] = [];

  if (senha.length < SENHA_TAMANHO_MINIMO) {
    erros.push(`A senha deve ter no mínimo ${SENHA_TAMANHO_MINIMO} caracteres.`);
  }

  if (Buffer.byteLength(senha) > SENHA_BYTES_MAXIMO) {
    erros.push(`A senha deve ter no máximo ${SENHA_BYTES_MAXIMO} bytes.`);
  }

  for (const regra of REGRAS_SENHA) {
    if (!regra.teste.test(senha)) erros.push(regra.mensagem);
  }

  return erros;
}

export function assertSenhaForte(senha: string): void {
  const [primeiroErro] = validarRegrasSenha(senha);

  if (primeiroErro) throw new AppError(primeiroErro, 400);
}
