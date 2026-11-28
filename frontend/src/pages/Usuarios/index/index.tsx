import { Pencil, Plus, Users } from "lucide-react";
import { Badge } from "../../../components/Badge";
import { IconButton, PrimaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { SearchInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { Pagination } from "../../../components/Pagination";
import { Panel } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import type { User } from "../../../types";
import { roleLabel } from "../shared/interface";
import { useUsuarios } from "./useUsuarios";

export function Usuarios() {
  const { search, result, loading, setPage, handleSearch, handleCreate, handleEdit } = useUsuarios();

  return (
    <>
      <PageHeader icon={Users}
        title="Usuários"
        subtitle="Contas cadastradas e permissões de acesso."
        actions={
          <PrimaryButton onClick={handleCreate}>
            <Plus size={16} />
            Cadastrar usuário
          </PrimaryButton>
        }
      />
      <Panel>
        <div className="border-b border-line p-3">
          <SearchInput value={search} onChange={handleSearch} placeholder="Buscar por nome ou email" />
        </div>
        {loading ? (
          <Loading />
        ) : result.data.length ? (
          <>
            <Table<User>
              rows={result.data}
              rowKey={(user) => user.id}
              columns={[
                { title: "Nome", render: (user) => user.name },
                { title: "Email", render: (user) => user.email },
                { title: "Telefone", render: (user) => user.phone || "—", className: "whitespace-nowrap" },
                { title: "Perfil", render: (user) => roleLabel[user.role] },
                { title: "Situação", render: (user) => <Badge tone={user.active ? "success" : "muted"}>{user.active ? "Ativo" : "Inativo"}</Badge> },
                {
                  title: <span className="sr-only">Ações</span>,
                  className: "w-px",
                  render: (user) => (
                    <IconButton aria-label={`Gerenciar acesso de ${user.name}`} onClick={() => handleEdit(user)}>
                      <Pencil size={16} />
                    </IconButton>
                  ),
                },
              ]}
            />
            <Pagination page={result.meta.page} limit={result.meta.limit} total={result.meta.total} onChange={setPage} />
          </>
        ) : (
          <Empty title="Nenhum usuário encontrado." />
        )}
      </Panel>
    </>
  );
}
