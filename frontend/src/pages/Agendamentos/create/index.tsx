import { ClipboardList } from "lucide-react";
import { SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { BookingFlow } from "../@components/BookingFlow";
import { useReservaPage } from "../@components/useReservaPage";

const TITLE = "Novo agendamento";
const SUBTITLE = "Escolha o ginásio, a data e um horário livre.";

export function CreateReserva() {
  const { gyms, loading, initial, handleDone, handleBack } = useReservaPage();

  if (!loading && gyms.length) {
    return <BookingFlow title={TITLE} subtitle={SUBTITLE} gyms={gyms} initial={initial} onDone={handleDone} onBack={handleBack} />;
  }

  return (
    <>
      <PageHeader icon={ClipboardList} title={TITLE} subtitle={SUBTITLE} />
      {loading ? (
        <Loading />
      ) : (
        <Empty title="Nenhum ginásio disponível para reserva." action={<SecondaryButton onClick={handleBack}>Voltar</SecondaryButton>} />
      )}
    </>
  );
}
