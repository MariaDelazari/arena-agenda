import { Clock } from "lucide-react";
import { Badge } from "../../../components/Badge";
import { Empty } from "../../../components/Empty";
import type { DayReservation } from "../../../types";
import { timeRange } from "../../../utils/format";
import { DashboardPanel } from "./DashboardPanel";

export function ReservasHojePanel({ reservations }: { reservations: DayReservation[] }) {
  return (
    <DashboardPanel title="Agenda de hoje" icon={Clock} link={{ to: "/agendamentos", label: "Ver agendamentos" }}>
      {reservations.length ? (
        <ul className="-my-2 divide-y divide-line-soft">
          {reservations.map((reservation) => (
            <li key={reservation.id} className="flex items-center gap-4 py-2.5">
              <span className="w-24 shrink-0 font-semibold tabular-nums">{timeRange(reservation.starts, reservation.ends)}</span>
              <div className="min-w-0 flex-1">
                <span className="block truncate font-medium">{reservation.title}</span>
                <span className="block truncate text-muted">
                  {reservation.gymName} · {reservation.userName}
                </span>
              </div>
              {reservation.kind === "BLOCK" ? (
                <Badge tone="warning">Bloqueio</Badge>
              ) : reservation.outsideHours ? (
                <Badge tone="info">Fora do horário</Badge>
              ) : (
                <Badge tone="success">Reserva</Badge>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="Nenhuma reserva para hoje." />
      )}
    </DashboardPanel>
  );
}
