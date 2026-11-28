import { CalendarDays, Clock3, Pencil, Plus, Trash2, Warehouse } from "lucide-react";
import { Badge } from "../../../components/Badge";
import { DangerButton, IconButton, PrimaryButton, SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { FormActions } from "../../../components/FormActions";
import { FilterField, SearchInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { Modal } from "../../../components/Modal";
import { PageHeader } from "../../../components/PageHeader";
import { Panel } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import type { Gym } from "../../../types";
import { durationLabel, plural } from "../../../utils/format";
import { type GinasioStatusFilter, ginasioStatusOptions } from "../shared/interface";
import { useGinasios } from "./useGinasios";

export function Ginasios() {
  const ginasios = useGinasios();
  const { isAdmin, search, status, gyms, loading, deleting, busy, setSearch, setStatus, setDeleting } = ginasios;

  return (
    <>
      <PageHeader icon={Warehouse}
        title="Ginásios"
        subtitle="Espaços disponíveis para reserva, com modalidades, equipamentos e regras."
        actions={
          isAdmin && (
            <PrimaryButton onClick={ginasios.handleCreate}>
              <Plus size={16} />
              Cadastrar ginásio
            </PrimaryButton>
          )
        }
      />
      <Panel>
        <div className="flex flex-wrap items-end gap-3 border-b border-line p-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Buscar por nome ou endereço" />
          {isAdmin && (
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
          <span className="ml-auto self-center text-muted">{plural(gyms.length, "ginásio", "ginásios")}</span>
        </div>
        {loading ? (
          <Loading />
        ) : gyms.length ? (
          <Table<Gym>
            rows={gyms}
            rowKey={(gym) => gym.id}
            columns={[
              {
                title: "Nome",
                render: (gym) => (
                  <>
                    <strong className="font-medium">{gym.name}</strong>
                    {gym.description && <span className="block text-xs text-muted">{gym.description}</span>}
                  </>
                ),
              },
              { title: "Endereço", render: (gym) => gym.address },
              { title: "Modalidades", render: (gym) => gym.sports.join(", ") || "—" },
              { title: "Durações", render: (gym) => gym.durations.map(durationLabel).join(", "), className: "whitespace-nowrap" },
              ...(isAdmin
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
                    {isAdmin && (
                      <>
                        <IconButton aria-label="Editar" onClick={() => ginasios.handleEdit(gym)}>
                          <Pencil size={16} />
                        </IconButton>
                        <IconButton aria-label="Funcionamento" onClick={() => ginasios.handleSchedule(gym)}>
                          <Clock3 size={16} />
                        </IconButton>
                        <IconButton aria-label="Excluir" onClick={() => setDeleting(gym)}>
                          <Trash2 size={16} />
                        </IconButton>
                      </>
                    )}
                  </div>
                ),
              },
            ]}
          />
        ) : (
          <Empty title="Nenhum ginásio encontrado." description={search ? "Ajuste a pesquisa." : undefined} />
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
