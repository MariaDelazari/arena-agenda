export function passwordRules(value: string): true | string {
  if (value.length < 8) return "A senha deve ter no mínimo 8 caracteres.";
  if (!/\p{Lu}/u.test(value)) return "A senha deve conter ao menos uma letra maiúscula.";
  if (!/\p{Ll}/u.test(value)) return "A senha deve conter ao menos uma letra minúscula.";
  if (!/[^\p{L}\p{N}\s]/u.test(value)) return "A senha deve conter ao menos um caractere especial.";
  return true;
}

export const PASSWORD_HINT = "Mínimo de 8 caracteres, com letra maiúscula, minúscula e caractere especial.";
