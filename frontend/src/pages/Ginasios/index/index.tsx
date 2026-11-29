import { CalendarDays, Clock3, MapPin, Pencil, Plus, Trash2, Warehouse } from "lucide-react";
import { Badge } from "../../../components/Badge";
import { DangerButton, IconButton, PrimaryButton, SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { FilterPanel } from "../../../components/FilterPanel";
import { FormActions } from "../../../components/FormActions";
import { FilterField, SearchInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { MetricCard } from "../../../components/MetricCard";
import { Modal } from "../../../components/Modal";
import { PageHeader } from "../../../components/PageHeader";
import { Panel } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import type { Gym } from "../../../types";
import { durationLabel, plural } from "../../../utils/format";
import { type GinasioStatusFilter, ginasioStatusOptions } from "../shared/interface";
import { buildGymMetrics } from "./metricCards.config";
import { useGinasios } from "./useGinasios";

function Tags({ items }: { items: string[] }) {
  if (!items.length) return <span className="text-muted">—</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((item) => (
        <span key={item} className="rounded-md bg-page px-2 py-0.5 text-xs font-medium whitespace-nowrap text-ink">
          {item}
        </span>
      ))}
    </div>
  );
}

export function Ginasios() {
  const ginasios = useGinasios();
  const { canManage, canCreate, canDelete, canConfigure, search, status, gyms, allGyms, loading, deleting, busy, setSearch, setStatus, setDeleting } = ginasios;

  return (
    <>
      <PageHeader
        icon={Warehouse}
        title="Ginásios"
        subtitle="Espaços públicos disponíveis para reserva, com modalidades, equipamentos e regras."
        actions={
          canCreate && (
            <PrimaryButton onClick={ginasios.handleCreate}>
              <Plus size={16} />
              Novo ginásio
            </PrimaryButton>
          )
        }
      />

      {canManage && (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {buildGymMetrics(allGyms).map((card) => (
            <MetricCard key={card.key} label={card.label} value={card.value} icon={card.icon} tone={card.tone} />
          ))}
        </div>
      )}

      <FilterPanel hint="Refine a listagem por nome, endereço ou situação." canClear={ginasios.canClearFilters} onClear={ginasios.handleClearFilters}>
        <SearchInput value={search} onChange={setSearch} placeholder="Buscar por nome ou endereço" />
        {canManage && (
          <FilterField label="Situação">
            <select value={status} onChange={(event) => setStatus(event.target.value as GinasioStatusFilter)}>
              {ginasioStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FilterField>
        )}
      </FilterPanel>

      <Panel>
        {loading ? (
          <Loading />
        ) : gyms.length ? (
          <>
            <Table<Gym>
              rows={gyms}
              rowKey={(gym) => gym.id}
              columns={[
                {
                  title: "Ginásio",
                  render: (gym) => (
                    <div className="flex items-center gap-3">
                      <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${gym.active ? "bg-primary-soft text-primary" : "bg-page text-muted"}`}>
                        <Warehouse size={18} />
                      </span>
                      <div className="min-w-0">
                        <strong className="block font-semibold">{gym.name}</strong>
                        <span className="flex items-center gap-1 text-xs text-muted">
                          <MapPin size={12} className="shrink-0" />
                          {gym.address}
                        </span>
                      </div>
                    </div>
                  ),
                },
                { title: "Modalidades", render: (gym) => <Tags items={gym.sports} /> },
                { title: "Capacidade", render: (gym) => (gym.capacity ? `${gym.capacity} pessoas` : <span className="text-muted">—</span>), className: "whitespace-nowrap" },
                { title: "Durações", render: (gym) => gym.durations.map(durationLabel).join(", "), className: "whitespace-nowrap" },
                ...(canManage
                  ? [{ title: "Situação", render: (gym: Gym) => <Badge tone={gym.active ? "success" : "muted"}>{gym.active ? "Ativo" : "Inativo"}</Badge> }]
                  : []),
                {
                  title: <span className="sr-only">Ações</span>,
                  className: "w-px",
                  render: (gym) => (
                    <div className="flex justify-end">
                      {gym.active && (
                        <IconButton aria-label="Ver agenda" onClick={() => ginasios.handleAgenda(gym)}>
                          <CalendarDays size={16} />
                        </IconButton>
                      )}
                      {canConfigure && (
                        <IconButton aria-label="Funcionamento" onClick={() => ginasios.handleSchedule(gym)}>
                          <Clock3 size={16} />
                        </IconButton>
                      )}
                      {canManage && (
                        <IconButton aria-label="Editar" onClick={() => ginasios.handleEdit(gym)}>
                          <Pencil size={16} />
                        </IconButton>
                      )}
                      {canDelete && (
                        <IconButton aria-label="Excluir" className="hover:text-danger" onClick={() => setDeleting(gym)}>
                          <Trash2 size={16} />
                        </IconButton>
                      )}
                    </div>
                  ),
                },
              ]}
            />
            <p className="border-t border-line-soft px-4 py-3 text-muted">{plural(gyms.length, "ginásio encontrado", "ginásios encontrados")}</p>
          </>
        ) : (
          <Empty title="Nenhum ginásio encontrado." description={ginasios.canClearFilters ? "Ajuste ou limpe os filtros." : undefined} />
        )}
      </Panel>

      {deleting && (
        <Modal
          title="Excluir ginásio"
          description="Só é possível excluir ginásios sem reservas ou bloqueios. Nos demais casos, inative o ginásio."
          onClose={() => setDeleting(undefined)}
        >
          <p>
            Confirma a exclusão de <strong>{deleting.name}</strong>?
          </p>
          <FormActions>
            <SecondaryButton onClick={() => setDeleting(undefined)} disabled={busy}>
              Voltar
            </SecondaryButton>
            <DangerButton onClick={ginasios.handleDelete} disabled={busy}>
              {busy ? "Excluindo…" : "Excluir"}
            </DangerButton>
          </FormActions>
        </Modal>
      )}
    </>
  );
}
