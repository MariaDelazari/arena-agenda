import { Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { Badge } from "../../../components/Badge";
import { DangerButton, IconButton, PrimaryButton, SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { FilterPanel } from "../../../components/FilterPanel";
import { FormActions } from "../../../components/FormActions";
import { FilterField, SearchInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { Modal } from "../../../components/Modal";
import { PageHeader } from "../../../components/PageHeader";
import { Panel } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import type { ActiveFilter } from "../../../hooks/usePaginatedSearch";
import type { PermissionGroup } from "../../../types";
import { plural } from "../../../utils/format";
import { useGruposPermissao } from "./useGruposPermissao";

export function GruposPermissao() {
  const grupos = useGruposPermissao();
  const { groups, loading, deleting, busy, canManage, setDeleting } = grupos;

  return (
    <>
      <PageHeader
        icon={ShieldCheck}
        title="Grupos de permissão"
        subtitle="Defina o que cada perfil da equipe pode ver e fazer no sistema."
        actions={
          canManage && (
            <PrimaryButton onClick={grupos.handleCreate}>
              <Plus size={16} />
              Novo grupo
            </PrimaryButton>
          )
        }
      />
      <FilterPanel hint="Busque pelo nome do grupo." canClear={grupos.canClearFilters} onClear={grupos.handleClearFilters}>
        <SearchInput value={grupos.search} onChange={grupos.setSearch} placeholder="Buscar grupo" />
        <FilterField label="Situação">
          <select value={grupos.active} onChange={(event) => grupos.setActive(event.target.value as ActiveFilter)}>
            <option value="">Todas</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </select>
        </FilterField>
      </FilterPanel>
      <Panel>
        {loading ? (
          <Loading />
        ) : groups.length ? (
          <Table<PermissionGroup>
            rows={groups}
            rowKey={(group) => group.id}
            columns={[
              {
                title: "Grupo",
                render: (group) => (
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                      <ShieldCheck size={18} />
                    </span>
                    <div className="min-w-0">
                      <strong className="block font-semibold">{group.name}</strong>
                      <span className="block truncate text-xs text-muted">{group.description || "—"}</span>
                    </div>
                  </div>
                ),
              },
              { title: "Permissões", render: (group) => plural(group.permissions.length, "permissão", "permissões"), className: "whitespace-nowrap" },
              { title: "Funcionários", render: (group) => group.employees ?? 0 },
              { title: "Situação", render: (group) => <Badge tone={group.active ? "success" : "muted"}>{group.active ? "Ativo" : "Inativo"}</Badge> },
              {
                title: <span className="sr-only">Ações</span>,
                className: "w-px",
                render: (group) =>
                  canManage && (
                    <div className="flex justify-end">
                      <IconButton aria-label={`Editar ${group.name}`} onClick={() => grupos.handleEdit(group)}>
                        <Pencil size={16} />
                      </IconButton>
                      <IconButton aria-label={`Excluir ${group.name}`} className="hover:text-danger" onClick={() => setDeleting(group)}>
                        <Trash2 size={16} />
                      </IconButton>
                    </div>
                  ),
              },
            ]}
          />
        ) : (
          <Empty title="Nenhum grupo encontrado." description={grupos.canClearFilters ? "Ajuste ou limpe os filtros." : undefined} />
        )}
      </Panel>
      {deleting && (
        <Modal title="Excluir grupo" description="Só é possível excluir grupos sem funcionários. Nos demais casos, inative o grupo." onClose={() => setDeleting(undefined)}>
          <p>
            Confirma a exclusão do grupo <strong>{deleting.name}</strong>?
          </p>
          <FormActions>
            <SecondaryButton disabled={busy} onClick={() => setDeleting(undefined)}>
              Voltar
            </SecondaryButton>
            <DangerButton disabled={busy} onClick={grupos.handleDelete}>
              {busy ? "Excluindo…" : "Excluir"}
            </DangerButton>
          </FormActions>
        </Modal>
      )}
    </>
  );
}
