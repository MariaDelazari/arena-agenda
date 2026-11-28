import { Warehouse } from "lucide-react";
import { Empty } from "../../../components/Empty";
import type { Dashboard } from "../../../types";
import { DashboardPanel } from "./DashboardPanel";

const hours = (minutes: number) => `${Math.round(minutes / 60)}h`;

export function OcupacaoPanel({ occupancy }: { occupancy: Dashboard["occupancy"] }) {
  return (
    <DashboardPanel title="Ocupação por ginásio" icon={Warehouse} link={{ to: "/ginasios", label: "Ver ginásios" }}>
      {occupancy.length ? (
        <ul className="flex flex-col gap-4">
          {occupancy.map((gym) => {
            const rate = gym.openMinutes ? gym.bookedMinutes / gym.openMinutes : 0;
            return (
              <li key={gym.gymId}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <span className="truncate font-medium">{gym.name}</span>
                  <span className="shrink-0 font-semibold">{gym.openMinutes ? `${Math.round(rate * 100)}%` : "Sem horário"}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-line-soft">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(rate * 100, 100)}%` }} />
                </div>
                <span className="mt-1 block text-xs text-muted">
                  {hours(gym.bookedMinutes)} reservadas de {hours(gym.openMinutes)} abertas na semana
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty title="Nenhum ginásio ativo." />
      )}
    </DashboardPanel>
  );
}
