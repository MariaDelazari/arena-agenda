import { Panel, PanelBody, PanelHeading } from "../../../components/Panel";
import type { Gym } from "../../../types";
import { durationLabel } from "../../../utils/format";

export function GymPreview({ gym }: { gym: Gym }) {
  const itens = [
    ["Endereço", gym.address],
    ["Modalidades", gym.sports.join(", ") || "—"],
    ["Equipamentos", gym.resources.join(", ") || "—"],
    ["Antecedência mínima", durationLabel(gym.minLeadMinutes)],
    ["Reserva até", `${gym.maxLeadDays} dias à frente`],
    ["Cancelamento", `até ${durationLabel(gym.cancelLeadMinutes)} antes`],
  ];

  return (
    <Panel className="max-lg:hidden">
      <PanelHeading title={gym.name} />
      <PanelBody className="gap-0">
        {gym.description && <p className="mb-3 text-muted">{gym.description}</p>}
        <dl className="flex flex-col gap-2">
          {itens.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </PanelBody>
    </Panel>
  );
}
