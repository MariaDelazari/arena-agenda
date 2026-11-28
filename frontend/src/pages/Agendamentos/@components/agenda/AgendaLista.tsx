import { useReservas } from "../../index/useReservas";
import { ReservationList } from "../ReservationList";

export function AgendaLista() {
  return <ReservationList {...useReservas("BOOKING")} />;
}
