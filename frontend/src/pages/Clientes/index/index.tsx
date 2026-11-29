import { Check, Contact, X } from "lucide-react";
import { SecondaryButton } from "../../../components/buttons";
import { FilterField } from "../../../components/inputs";
import { PeopleListPage } from "../../../components/PeopleListPage";
import type { Client } from "../../../types";
import { type SituacaoFilter, useClientes } from "./useClientes";

const statusBadge = (client: Client) => {
  if (client.status === "PENDING") return { tone: "warning" as const, label: "Aguardando aprovação" };
  if (client.status === "REJECTED") return { tone: "muted" as const, label: "Recusado" };
  return client.active ? { tone: "success" as const, label: "Ativo" } : { tone: "muted" as const, label: "Inativo" };
};

export function Clientes() {
  const clientes = useClientes();
  const { list, situacao, reviewing, canReview } = clientes;

  return (
    <PeopleListPage<Client>
      icon={Contact}
      title="Clientes"
      subtitle="Pessoas, times e entidades que reservam os ginásios."
      createLabel="Novo cliente"
      emptyTitle={situacao === "pendente" ? "Nenhum cadastro aguardando aprovação." : "Nenhum cliente encontrado."}
      list={list}
      person={(client) => client.person}
      active={(client) => client.active}
      status={statusBadge}
      onCreate={clientes.handleCreate}
      onEdit={clientes.handleEdit}
      extraFiltersActive={Boolean(situacao)}
      onClearExtra={() => clientes.handleSituacao("")}
      extraFilters={
        <FilterField label="Cadastro">
          <select value={situacao} onChange={(event) => clientes.handleSituacao(event.target.value as SituacaoFilter)}>
            <option value="">Todos</option>
            <option value="pendente">Aguardando aprovação</option>
            <option value="recusado">Recusados</option>
          </select>
        </FilterField>
      }
      rowActions={(client) =>
        canReview &&
        client.status !== "APPROVED" && (
          <>
            <SecondaryButton small disabled={reviewing === client.id} onClick={() => clientes.handleApprove(client)}>
              <Check size={14} />
              Aprovar
            </SecondaryButton>
            {client.status === "PENDING" && (
              <SecondaryButton small disabled={reviewing === client.id} onClick={() => clientes.handleReject(client)}>
                <X size={14} />
                Recusar
              </SecondaryButton>
            )}
          </>
        )
      }
      columns={[
        { title: "Equipe ou entidade", render: (client) => client.team || <span className="text-muted">—</span> },
        { title: "Telefone", render: (client) => client.person.phone || <span className="text-muted">—</span>, className: "whitespace-nowrap" },
        { title: "Acesso", render: (client) => client.login?.email ?? <span className="text-muted">Sem acesso</span> },
      ]}
    />
  );
}
