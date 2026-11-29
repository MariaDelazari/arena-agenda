export type ExcecaoTipo = "closed" | "special" | "block";

export interface ExcecaoFormValues {
  date: string;
  tipo: ExcecaoTipo;
  opens: number;
  closes: number;
  reason: string;
}

export const excecaoTipos: { value: ExcecaoTipo; label: string }[] = [
  { value: "closed", label: "Fechado o dia todo" },
  { value: "special", label: "Horário especial" },
  { value: "block", label: "Bloquear um horário" },
];

export const SEMANA = [1, 2, 3, 4, 5, 6, 0];
