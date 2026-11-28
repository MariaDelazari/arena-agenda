import { ClipboardList } from "lucide-react";
import { SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { BookingFlow } from "../@components/BookingFlow";
import { useReservaPage } from "../@components/useReservaPage";

export function CreateReserva() {
  const { gyms, loading, initial, handleDone, handleBack } = useReservaPage();

  return (
    <>
      <PageHeader icon={ClipboardList} title="Nova reserva" subtitle="Escolha o ginásio, a data e o horário de início." />
      {loading ? (
        <Loading />
      ) : gyms.length ? (
        <BookingFlow gyms={gyms} initial={initial} onDone={handleDone} onBack={handleBack} />
      ) : (
        <Empty
          title="Nenhum ginásio disponível para reserva."
          action={<SecondaryButton onClick={handleBack}>Voltar</SecondaryButton>}
        />
      )}
    </>
  );
}
