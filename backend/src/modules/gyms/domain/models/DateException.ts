/** Substitui o funcionamento semanal em uma data: fechado ou com um período especial. */
export class DateException {
  id: string;
  gymId: string;
  date: string;
  closed: boolean;
  opens: number | null;
  closes: number | null;
  reason: string;
}
