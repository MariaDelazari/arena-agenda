import { Plus } from "lucide-react";
import { PrimaryButton } from "../../../components/buttons";
import { PanelHeading } from "../../../components/Panel";
import { ReservationList } from "../../Agendamentos/@components/ReservationList";
import { useReservas } from "../../Agendamentos/index/useReservas";

export function BloqueiosGinasio({ gymId }: { gymId: string }) {
  const reservas = useReservas("BLOCK", gymId);

  return (
    <ReservationList
      {...reservas}
      heading={
        <>
          <PanelHeading
            title="Bloqueios de horário"
            action={
              <PrimaryButton small onClick={reservas.handleCreate}>
                <Plus size={14} />
                Novo bloqueio
              </PrimaryButton>
            }
          />
          <p className="px-5 pt-4 text-muted">Faixas de horário em que o ginásio não recebe reservas, como manutenção ou eventos da prefeitura.</p>
        </>
      }
    />
  );
}
