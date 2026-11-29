import { PersonKind } from "../enums/PersonKind";

export const onlyDigits = (value: string) => value.replace(/\D/g, "");

function checkDigit(digits: number[], weights: number[]): number {
  const total = digits.reduce((sum, digit, index) => sum + digit * weights[index], 0);
  const rest = total % 11;
  return rest < 2 ? 0 : 11 - rest;
}

function isValidCpf(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1+$/.test(cpf)) return false;
  const digits = [...cpf].map(Number);
  const first = checkDigit(digits.slice(0, 9), [10, 9, 8, 7, 6, 5, 4, 3, 2]);
  const second = checkDigit(digits.slice(0, 10), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  return first === digits[9] && second === digits[10];
}

function isValidCnpj(cnpj: string): boolean {
  if (!/^\d{14}$/.test(cnpj) || /^(\d)\1+$/.test(cnpj)) return false;
  const digits = [...cnpj].map(Number);
  const first = checkDigit(digits.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const second = checkDigit(digits.slice(0, 13), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return first === digits[12] && second === digits[13];
}

export function isValidDocument(kind: PersonKind, document: string): boolean {
  return kind === PersonKind.FISICA ? isValidCpf(document) : isValidCnpj(document);
}
