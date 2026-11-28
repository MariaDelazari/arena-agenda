import { Eye, Pencil, Plus, X } from "lucide-react";
import { Badge } from "../../../components/Badge";
import { IconButton, PrimaryButton, TextButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { CheckboxInput, FilterField, SearchInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { Panel } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import type { ReservationStatus } from "../../../types";
import { dateLabel, timeRange } from "../../../utils/format";
import type { UseAgendamentos } from "../index/useAgendamentos";
import { statusLabels, statusTone } from "../shared/interface";
import { CancelReservationModal } from "./CancelReservationModal";
import { ReservationDetailsModal } from "./ReservationDetailsModal";

export function ReservationList(props: UseAgendamentos) {
  const { kind, blocks, isAdmin, filters, reservations, gyms, loading, detail, canceling, busy, canClearFilters } = props;
  const { isEditable, updateFilter, setDetail, setCanceling, handleCancel, handleClearFilters, handleCreate, handleEdit } = props;
  const labels = statusLabels[kind];

  return (
    <>
      <PageHeader
        eyebrow={blocks ? "ADMINISTRAÇÃO / DISPONIBILIDADE" : isAdmin ? "ADMINISTRAÇÃO / AGENDAMENTOS" : "SEUS AGENDAMENTOS"}
        title={blocks ? "Espaço para manutenção e eventos." : "Cada partida, no seu horário."}
        subtitle={
          blocks ? "Bloqueios impedem novas reservas no intervalo escolhido." : "Acompanhe, remarque ou cancele agendamentos e consulte o histórico."
        }
        actions={
          <PrimaryButton onClick={handleCreate}>
            <Plus size={17} />
            {blocks ? "Novo bloqueio" : "Nova reserva"}
          </PrimaryButton>
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-2.5 md:gap-[15px]">
        <SearchInput value={filters.search} onChange={(value) => updateFilter("search", value)} placeholder="Buscar agendamentos" />
        <FilterField label="Data">
          <input type="date" value={filters.date} onChange={(event) => updateFilter("date", event.target.value)} />
        </FilterField>
        <FilterField label="Ginásio">
          <select value={filters.gymId} onChange={(event) => updateFilter("gymId", event.target.value)}>
            <option value="">Todos</option>
            {gyms.map((gym) => (
              <option key={gym.id} value={gym.id}>
                {gym.name}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Situação">
          <select value={filters.status} onChange={(event) => updateFilter("status", event.target.value as ReservationStatus | "")}>
            <option value="">Todas</option>
            <option value="CONFIRMED">{blocks ? "Ativos" : "Confirmadas"}</option>
            <option value="CANCELLED">{blocks ? "Liberados" : "Canceladas"}</option>
            <option value="COMPLETED">Encerrados</option>
          </select>
        </FilterField>
        {isAdmin && !blocks && (
          <CheckboxInput compact label="Somente minhas" checked={filters.mine} onChange={(event) => updateFilter("mine", event.target.checked)} />
        )}
        {canClearFilters && <TextButton onClick={handleClearFilters}>Limpar filtros</TextButton>}
      </div>
      {loading ? (
        <Loading />
      ) : reservations.length ? (
        <Panel>
          <Table
            rows={reservations}
            rowKey={(reservation) => reservation.id}
            footer={`${reservations.length} ${blocks ? "bloqueios" : "agendamentos"} encontrados · até 500 registros por consulta`}
            columns={[
              {
                title: "Atividade / espaço",
                render: (reservation) => (
                  <>
                    <strong className="font-[550]">{reservation.title}</strong>
                    <span className="mt-[5px] block text-xs text-sage">{reservation.gymName}</span>
                  </>
                ),
              },
              {
                title: "Data e horário",
                render: (reservation) => (
                  <>
                    {dateLabel(reservation.date, { month: "short", year: "numeric" })}
                    <span className="mt-[5px] block text-xs text-sage">{timeRange(reservation.starts, reservation.ends)}</span>
                  </>
                ),
              },
              ...(isAdmin ? [{ title: "Responsável", render: (reservation: (typeof reservations)[number]) => reservation.userName }] : []),
              {
                title: "Situação",
                render: (reservation) => <Badge tone={statusTone[reservation.status]}>{labels[reservation.status]}</Badge>,
              },
              {
                title: <span className="sr-only">Ações</span>,
                render: (reservation) => (
                  <div className="flex justify-end gap-[3px]">
                    <IconButton title="Detalhes e histórico" aria-label={`Detalhes de ${reservation.title}`} onClick={() => setDetail(reservation)}>
                      <Eye size={17} />
                    </IconButton>
                    {isEditable(reservation) && (
                      <>
                        <IconButton title="Editar" aria-label={`Editar ${reservation.title}`} onClick={() => handleEdit(reservation)}>
                          <Pencil size={16} />
                        </IconButton>
                        <IconButton
                          title={blocks ? "Liberar bloqueio" : "Cancelar reserva"}
                          aria-label={`Cancelar ${reservation.title}`}
                          onClick={() => setCanceling(reservation)}
                        >
                          <X size={17} />
                        </IconButton>
                      </>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </Panel>
      ) : (
        <Empty
          title={blocks ? "Nenhum bloqueio encontrado" : "A agenda está pronta para você."}
          description={
            blocks
              ? "Cadastre um bloqueio quando o ginásio precisar ficar indisponível."
              : "Faça sua primeira reserva ou ajuste os filtros para consultar outros registros."
          }
          action={
            <PrimaryButton onClick={handleCreate}>
              <Plus size={17} />
              {blocks ? "Cadastrar bloqueio" : "Reservar um horário"}
            </PrimaryButton>
          }
        />
      )}
      {detail && <ReservationDetailsModal reservation={detail} onClose={() => setDetail(undefined)} />}
      {canceling && (
        <CancelReservationModal reservation={canceling} busy={busy} onConfirm={handleCancel} onClose={() => setCanceling(undefined)} />
      )}
    </>
  );
}
