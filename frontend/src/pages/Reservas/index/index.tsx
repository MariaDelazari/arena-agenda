import { ReservationList } from "../@components/ReservationList";
import { useReservas } from "./useReservas";

export function Reservas() {
  return <ReservationList {...useReservas("BOOKING")} />;
}
