import { ClipboardList } from "lucide-react";
import { useParams } from "react-router-dom";
import { Empty } from "../../../components/Empty";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { BookingFlow } from "../@components/BookingFlow";
import { useReservaPage } from "../@components/useReservaPage";

export function EditReserva() {
  const { id } = useParams();
  const { gyms, editing, loading, initial, handleDone, handleBack } = useReservaPage(id);

  return (
    <>
      <PageHeader icon={ClipboardList} title="Remarcar reserva" subtitle="Escolha a nova data e o novo horário." />
      {loading ? (
        <Loading />
      ) : editing ? (
        <BookingFlow gyms={gyms} initial={initial} editing={editing} onDone={handleDone} onBack={handleBack} />
      ) : (
        <Empty title="Reserva não encontrada." />
      )}
    </>
  );
}
