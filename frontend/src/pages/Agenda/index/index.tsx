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
        title={id ? "Remarcar reserva" : "Nova reserva"}
        subtitle="Escolha o ginásio, a data e o horário de início."
      />
      {loading ? (
        <Loading />
      ) : gyms.length && (!id || editing) ? (
        <BookingFlow key={id ?? "new"} gyms={gyms} initialGymId={initialGymId} editing={editing} onDone={handleDone} onBack={handleBack} />
      ) : (
        <Empty
          title="Nenhum ginásio disponível"
          description="Os ginásios aparecem aqui depois de cadastrados e com o funcionamento configurado."
          action={<SecondaryButton onClick={handleGyms}>Consultar ginásios</SecondaryButton>}
        />
      )}
    </>
  );
}
