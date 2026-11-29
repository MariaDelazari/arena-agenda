import { UsersRound } from "lucide-react";
import { TextButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { FilterPanel } from "../../../components/FilterPanel";
import { FilterField, SearchInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { Pagination } from "../../../components/Pagination";
import { Panel } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import type { PersonRole, PersonWithRoles } from "../../../types";
import { formatDocument } from "../../../utils/document";
import { usePessoas } from "./usePessoas";

const roleBadges: { key: "employeeId" | "clientId" | "sponsorId"; label: string; className: string }[] = [
  { key: "employeeId", label: "Funcionário", className: "bg-primary-soft text-primary" },
  { key: "clientId", label: "Cliente", className: "bg-info-soft text-info" },
  { key: "sponsorId", label: "Patrocinador", className: "bg-warning-soft text-warning" },
];

export function Pessoas() {
  const { list, role, links, handleRole, handleClear, handleOpen } = usePessoas();

  return (
    <>
      <PageHeader icon={UsersRound} title="Pessoas" subtitle="Cadastro geral de pessoas físicas e jurídicas e seus papéis no sistema." />
      <FilterPanel hint="Busque por nome, documento ou email." canClear={list.canClear || Boolean(role)} onClear={handleClear}>
        <SearchInput value={list.search} onChange={list.handleSearch} placeholder="Buscar por nome, documento ou email" />
        <FilterField label="Papel">
          <select value={role} onChange={(event) => handleRole(event.target.value as PersonRole | "")}>
            <option value="">Todos</option>
            <option value="employee">Funcionários</option>
            <option value="client">Clientes</option>
            <option value="sponsor">Patrocinadores</option>
          </select>
        </FilterField>
      </FilterPanel>
      <Panel>
        {list.loading ? (
          <Loading />
        ) : list.result.data.length ? (
          <>
            <Table<PersonWithRoles>
              rows={list.result.data}
              rowKey={(person) => person.id}
              columns={[
                {
                  title: "Nome",
                  render: (person) => (
                    <div className="min-w-0">
                      <strong className="block truncate font-semibold">{person.tradeName || person.name}</strong>
                      <span className="block truncate text-xs text-muted">
                        {person.kind === "JURIDICA" ? "Pessoa jurídica" : "Pessoa física"}
                        {person.document && ` · ${formatDocument(person.document)}`}
                      </span>
                    </div>
                  ),
                },
                {
                  title: "Papéis",
                  render: (person) => (
                    <div className="flex flex-wrap gap-1">
                      {roleBadges
                        .filter((badge) => person[badge.key])
                        .map((badge) => (
                          <span key={badge.key} className={`rounded-md px-2 py-0.5 text-xs font-medium ${badge.className}`}>
                            {badge.label}
                          </span>
                        ))}
                    </div>
                  ),
                },
                { title: "Contato", render: (person) => person.email || person.phone || <span className="text-muted">—</span> },
                { title: "Acesso", render: (person) => person.loginEmail ?? <span className="text-muted">Sem acesso</span> },
                {
                  title: <span className="sr-only">Ações</span>,
                  className: "w-px whitespace-nowrap",
                  render: (person) => (
                    <div className="flex justify-end gap-3">
                      {links(person).map((link) => (
                        <TextButton key={link.to} onClick={() => handleOpen(link.to)}>
                          {link.label}
                        </TextButton>
                      ))}
                    </div>
                  ),
                },
              ]}
            />
            <Pagination page={list.result.meta.page} limit={list.result.meta.limit} total={list.result.meta.total} onChange={list.setPage} />
          </>
        ) : (
          <Empty title="Nenhuma pessoa encontrada." />
        )}
      </Panel>
    </>
  );
}
