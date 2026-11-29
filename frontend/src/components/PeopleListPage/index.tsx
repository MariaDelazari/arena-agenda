import { type LucideIcon, Pencil, Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "../Badge";
import { IconButton, PrimaryButton } from "../buttons";
import { Empty } from "../Empty";
import { FilterPanel } from "../FilterPanel";
import { FilterField, SearchInput } from "../inputs";
import { Loading } from "../Loading";
import { PageHeader } from "../PageHeader";
import { Pagination } from "../Pagination";
import { Panel } from "../Panel";
import { Table, type TableColumn } from "../Table";
import type { ActiveFilter, usePaginatedSearch } from "../../hooks/usePaginatedSearch";
import type { Person } from "../../types";
import { formatDocument } from "../../utils/document";

interface PeopleListPageProps<T> {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  createLabel: string;
  emptyTitle: string;
  list: ReturnType<typeof usePaginatedSearch<T>>;
  columns: TableColumn<T>[];
  person: (row: T) => Person;
  active: (row: T) => boolean;
  onCreate?: () => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  extraFilters?: ReactNode;
  status?: (row: T) => { tone: BadgeTone; label: string };
  rowActions?: (row: T) => ReactNode;
  extraFiltersActive?: boolean;
  onClearExtra?: () => void;
}

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
};

function PersonCell({ person }: { person: Person }) {
  const detail = formatDocument(person.document) || person.email || person.phone;
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
        {initials(person.tradeName || person.name)}
      </span>
      <div className="min-w-0">
        <strong className="block truncate font-semibold">{person.tradeName || person.name}</strong>
        <span className="block truncate text-xs text-muted">{person.tradeName ? person.name : detail || "—"}</span>
      </div>
    </div>
  );
}

const activeOptions: { value: ActiveFilter; label: string }[] = [
  { value: "", label: "Todas" },
  { value: "true", label: "Ativos" },
  { value: "false", label: "Inativos" },
];

export function PeopleListPage<T extends { id: string }>(props: PeopleListPageProps<T>) {
  const { icon, title, subtitle, createLabel, emptyTitle, list, columns, person, active, onCreate, onEdit, onDelete } = props;
  const { extraFilters, extraFiltersActive = false, onClearExtra, status, rowActions } = props;
  const statusOf = status ?? ((row: T) => (active(row) ? { tone: "success" as const, label: "Ativo" } : { tone: "muted" as const, label: "Inativo" }));

  return (
    <>
      <PageHeader
        icon={icon}
        title={title}
        subtitle={subtitle}
        actions={
          onCreate && (
            <PrimaryButton onClick={onCreate}>
              <Plus size={16} />
              {createLabel}
            </PrimaryButton>
          )
        }
      />
      <FilterPanel
        hint="Busque por nome, documento ou email."
        canClear={list.canClear || extraFiltersActive}
        onClear={() => {
          list.handleClear();
          onClearExtra?.();
        }}
      >
        <SearchInput value={list.search} onChange={list.handleSearch} placeholder="Buscar por nome, documento ou email" />
        <FilterField label="Situação">
          <select value={list.active} onChange={(event) => list.handleActive(event.target.value as ActiveFilter)}>
            {activeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterField>
        {extraFilters}
      </FilterPanel>
      <Panel>
        {list.loading ? (
          <Loading />
        ) : list.result.data.length ? (
          <>
            <Table<T>
              rows={list.result.data}
              rowKey={(row) => row.id}
              columns={[
                { title: "Nome", render: (row) => <PersonCell person={person(row)} /> },
                ...columns,
                { title: "Situação", render: (row) => <Badge tone={statusOf(row).tone}>{statusOf(row).label}</Badge> },
                {
                  title: <span className="sr-only">Ações</span>,
                  className: "w-px",
                  render: (row) => (
                    <div className="flex items-center justify-end gap-1">
                      {rowActions?.(row)}
                      {onEdit && (
                        <IconButton aria-label={`Editar ${person(row).name}`} onClick={() => onEdit(row)}>
                          <Pencil size={16} />
                        </IconButton>
                      )}
                      {onDelete && (
                        <IconButton aria-label={`Excluir ${person(row).name}`} className="hover:text-danger" onClick={() => onDelete(row)}>
                          <Trash2 size={16} />
                        </IconButton>
                      )}
                    </div>
                  ),
                },
              ]}
            />
            <Pagination page={list.result.meta.page} limit={list.result.meta.limit} total={list.result.meta.total} onChange={list.setPage} />
          </>
        ) : (
          <Empty title={emptyTitle} description={list.canClear ? "Ajuste ou limpe os filtros." : undefined} />
        )}
      </Panel>
    </>
  );
}
