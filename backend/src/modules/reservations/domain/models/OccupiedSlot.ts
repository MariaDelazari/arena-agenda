/** Bloco de 30 minutos ocupado por uma reserva ou bloqueio confirmado. */
export class OccupiedSlot {
  gymId: string;
  date: string;
  minute: number;
  reservationId: string;
}
