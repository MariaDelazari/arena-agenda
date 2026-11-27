/** "Concluída" não é gravada: é uma reserva confirmada cujo término já passou. */
export enum ReservationStatus {
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
  COMPLETED = "COMPLETED",
}
