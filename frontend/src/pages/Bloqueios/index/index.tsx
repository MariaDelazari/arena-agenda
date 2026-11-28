import { Ban, Plus } from "lucide-react";
import { PrimaryButton } from "../../../components/buttons";
import { PageHeader } from "../../../components/PageHeader";
import { ReservationList } from "../../Agendamentos/@components/ReservationList";
import { useReservas } from "../../Agendamentos/index/useReservas";

export function Bloqueios() {
  const reservas = useReservas("BLOCK");

  return (
    <>
      <PageHeader
        icon={Ban}
        title="Bloqueios"
        subtitle="Períodos em que o ginásio fica indisponível para reservas."
        actions={
          <PrimaryButton onClick={reservas.handleCreate}>
            <Plus size={16} />
            Novo bloqueio
          </PrimaryButton>
        }
      />
      <ReservationList {...reservas} />
    </>
  );
}
