import { Contact } from "lucide-react";
import { PeopleListPage } from "../../../components/PeopleListPage";
import type { Client } from "../../../types";
import { useClientes } from "./useClientes";

export function Clientes() {
  const { list, handleCreate, handleEdit } = useClientes();

  return (
    <PeopleListPage<Client>
      icon={Contact}
      title="Clientes"
      subtitle="Pessoas, times e entidades que reservam os ginásios."
      createLabel="Novo cliente"
      emptyTitle="Nenhum cliente encontrado."
      list={list}
      person={(client) => client.person}
      active={(client) => client.active}
      onCreate={handleCreate}
      onEdit={handleEdit}
      columns={[
        { title: "Equipe ou entidade", render: (client) => client.team || <span className="text-muted">—</span> },
        { title: "Telefone", render: (client) => client.person.phone || <span className="text-muted">—</span>, className: "whitespace-nowrap" },
        { title: "Acesso", render: (client) => client.login?.email ?? <span className="text-muted">Sem acesso</span> },
      ]}
    />
  );
}
