import { ReservationList } from "../@components/ReservationList";
import { useAgendamentos } from "./useAgendamentos";

export function Agendamentos() {
  return <ReservationList {...useAgendamentos("BOOKING")} />;
}
