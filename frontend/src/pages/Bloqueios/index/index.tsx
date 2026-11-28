import { ReservationList } from "../../Agendamentos/@components/ReservationList";
import { useAgendamentos } from "../../Agendamentos/index/useAgendamentos";

export function Bloqueios() {
  return <ReservationList {...useAgendamentos("BLOCK")} />;
}
