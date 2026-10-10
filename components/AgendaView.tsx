"use client";
import { useResource } from "../lib/hooks";
import type { Entry, Gym } from "../lib/types";
import { Alert, Empty, Loading, PageHeader } from "./ui";
import { BookingFlow } from "./BookingFlow";
export function AgendaView({
  initialGymId,
  editing,
  onDone,
  onBack,
  onGyms,
}: {
  initialGymId?: string;
  editing?: Entry;
  onDone: (entry: Entry) => void;
  onBack: () => void;
  onGyms: () => void;
}) {
  const gyms = useResource<Gym[]>("gyms?active=true");
  return (
    <>
      <PageHeader
        eyebrow="AGENDA / DISPONIBILIDADE"
        title={
          editing
            ? "Ajuste o horário. Preserve o jogo."
            : "Reserve espaço para uma boa partida."
        }
        description="Escolha o ginásio, consulte a disponibilidade e confirme seu horário."
      />
      <Alert message={gyms.error} />
      {gyms.loading ? (
        <Loading />
      ) : gyms.data?.length ? (
        <BookingFlow
          key={editing?.id ?? initialGymId ?? "new"}
          gyms={gyms.data}
          initialGymId={initialGymId}
          editing={editing}
          onDone={onDone}
          onBack={onBack}
        />
      ) : (
        <Empty
          title="Ainda não há ginásios ativos"
          description="Os espaços ficam disponíveis para reserva depois do cadastro e da configuração do funcionamento."
          action={
            <button className="button secondary" onClick={onGyms}>
              Consultar ginásios
            </button>
          }
        />
      )}
    </>
  );
}
