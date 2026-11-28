import { Ban, ClipboardList, Eye, Pencil, Plus, X } from "lucide-react";
import { Badge } from "../../../components/Badge";
import { IconButton, PrimaryButton, TextButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { CheckboxInput, FilterField, SearchInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { Pagination } from "../../../components/Pagination";
import { Panel } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import type { Reservation, ReservationStatus } from "../../../types";
import { formatDate, timeRange } from "../../../utils/format";
import type { UseReservas } from "../index/useReservas";
import { statusLabels, statusTone } from "../shared/interface";
import { CancelReservationModal } from "./CancelReservationModal";
import { ReservationDetailsModal } from "./ReservationDetailsModal";

export function ReservationList(props: UseReservas) {
  const { kind, blocks, isAdmin, filters, result, gyms, loading, detail, canceling, busy, canClearFilters } = props;
  const { isEditable, updateFilter, setPage, setDetail, setCanceling, handleCancel, handleClearFilters, handleCreate, handleEdit } =
    props;
  const labels = statusLabels[kind];

  return (
    <>
      <PageHeader icon={blocks ? Ban : ClipboardList}
        title={blocks ? "Bloqueios" : isAdmin ? "Reservas" : "Minhas reservas"}
        subtitle={blocks ? "Períodos em que o ginásio fica indisponível para reservas." : "Consulte, remarque ou cancele reservas."}
        actions={
          <PrimaryButton onClick={handleCreate}>
            <Plus size={16} />
            {blocks ? "Novo bloqueio" : "Nova reserva"}
          </PrimaryButton>
        }
      />
      <Panel>
        <div className="flex flex-wrap items-end gap-3 border-b border-line p-3">
          <SearchInput
            value={filters.search}
            onChange={(value) => updateFilter("search", value)}
            placeholder={blocks ? "Buscar bloqueios" : "Buscar reservas"}
          />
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
              <option value="CONFIRMED">{labels.CONFIRMED}</option>
              <option value="CANCELLED">{labels.CANCELLED}</option>
              <option value="COMPLETED">{labels.COMPLETED}</option>
            </select>
          </FilterField>
          {isAdmin && !blocks && (
            <CheckboxInput className="h-9" label="Somente as minhas" checked={filters.mine} onChange={(event) => updateFilter("mine", event.target.checked)} />
          )}
          {canClearFilters && (
            <TextButton className="h-9" onClick={handleClearFilters}>
              Limpar filtros
            </TextButton>
          )}
        </div>
        {loading ? (
          <Loading />
        ) : result.data.length ? (
          <>
            <Table<Reservation>
              rows={result.data}
              rowKey={(reservation) => reservation.id}
              columns={[
                { title: "Data", render: (reservation) => formatDate(reservation.date), className: "whitespace-nowrap" },
                { title: "Horário", render: (reservation) => timeRange(reservation.starts, reservation.ends), className: "whitespace-nowrap" },
                { title: "Ginásio", render: (reservation) => reservation.gymName },
                { title: blocks ? "Motivo" : "Atividade", render: (reservation) => reservation.title },
                ...(isAdmin && !blocks ? [{ title: "Responsável", render: (reservation: Reservation) => reservation.userName }] : []),
                { title: "Situação", render: (reservation) => <Badge tone={statusTone[reservation.status]}>{labels[reservation.status]}</Badge> },
                {
                  title: <span className="sr-only">Ações</span>,
                  className: "w-px",
                  render: (reservation) => (
                    <div className="flex justify-end">
                      <IconButton aria-label="Ver detalhes" onClick={() => setDetail(reservation)}>
                        <Eye size={16} />
                      </IconButton>
                      {isEditable(reservation) && (
                        <>
                          <IconButton aria-label={blocks ? "Editar" : "Remarcar"} onClick={() => handleEdit(reservation)}>
                            <Pencil size={16} />
                          </IconButton>
                          <IconButton aria-label={blocks ? "Liberar" : "Cancelar"} onClick={() => setCanceling(reservation)}>
                            <X size={16} />
                          </IconButton>
                        </>
                      )}
                    </div>
                  ),
                },
              ]}
            />
            <Pagination page={result.meta.page} limit={result.meta.limit} total={result.meta.total} onChange={setPage} />
          </>
        ) : (
          <Empty
            title={blocks ? "Nenhum bloqueio encontrado." : "Nenhuma reserva encontrada."}
            description={canClearFilters ? "Ajuste ou limpe os filtros." : undefined}
          />
        )}
      </Panel>
      {detail && <ReservationDetailsModal reservation={detail} onClose={() => setDetail(undefined)} />}
      {canceling && (
        <CancelReservationModal reservation={canceling} busy={busy} onConfirm={handleCancel} onClose={() => setCanceling(undefined)} />
      )}
    </>
  );
}
