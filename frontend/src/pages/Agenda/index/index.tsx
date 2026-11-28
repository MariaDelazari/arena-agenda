import { SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { BookingFlow } from "../@components/BookingFlow";
import { useAgenda } from "./useAgenda";

export function Agenda() {
  const { id, gyms, editing, loading, initialGymId, handleDone, handleBack, handleGyms } = useAgenda();

  return (
    <>
      <PageHeader
        eyebrow="AGENDA / DISPONIBILIDADE"
        title={id ? "Ajuste o horário. Preserve o jogo." : "Reserve espaço para uma boa partida."}
        subtitle="Escolha o ginásio, consulte a disponibilidade e confirme seu horário."
      />
      {loading ? (
        <Loading />
      ) : gyms.length && (!id || editing) ? (
        <BookingFlow key={id ?? "new"} gyms={gyms} initialGymId={initialGymId} editing={editing} onDone={handleDone} onBack={handleBack} />
      ) : (
        <Empty
          title="Ainda não há ginásios ativos"
          description="Os espaços ficam disponíveis para reserva depois do cadastro e da configuração do funcionamento."
          action={<SecondaryButton onClick={handleGyms}>Consultar ginásios</SecondaryButton>}
        />
      )}
    </>
  );
}
