import { ClipboardList } from "lucide-react";
import { useParams } from "react-router-dom";
import { Empty } from "../../../components/Empty";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { BookingFlow } from "../@components/BookingFlow";
import { useReservaPage } from "../@components/useReservaPage";

const TITLE = "Remarcar agendamento";
const SUBTITLE = "Escolha a nova data e o novo horário.";

export function EditReserva() {
  const { id } = useParams();
  const { gyms, editing, loading, initial, handleDone, handleBack } = useReservaPage(id);

  if (!loading && editing) {
    return <BookingFlow title={TITLE} subtitle={SUBTITLE} gyms={gyms} initial={initial} editing={editing} onDone={handleDone} onBack={handleBack} />;
  }

  return (
    <>
      <PageHeader icon={ClipboardList} title={TITLE} subtitle={SUBTITLE} />
      {loading ? <Loading /> : <Empty title="Reserva não encontrada." />}
    </>
  );
}
