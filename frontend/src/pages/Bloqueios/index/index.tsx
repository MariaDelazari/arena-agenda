import { ReservationList } from "../../Reservas/@components/ReservationList";
import { useReservas } from "../../Reservas/index/useReservas";

export function Bloqueios() {
  return <ReservationList {...useReservas("BLOCK")} />;
}
