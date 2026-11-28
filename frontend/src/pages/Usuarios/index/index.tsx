import { Plus, Settings2 } from "lucide-react";
import { Badge } from "../../../components/Badge";
import { IconButton, PrimaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { SearchInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { Panel } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import { plural } from "../../../utils/format";
import { roleLabel } from "../shared/interface";
import { useUsuarios } from "./useUsuarios";

export function Usuarios() {
  const { search, users, loading, setSearch, handleCreate, handleEdit } = useUsuarios();

  return (
    <>
      <PageHeader
        title="Usuários"
        subtitle="Contas cadastradas e permissões de acesso."
        actions={
          <PrimaryButton onClick={handleCreate}>
            <Plus size={18} />
            Cadastrar usuário
          </PrimaryButton>
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-2.5 md:gap-[15px]">
        <SearchInput value={search} onChange={setSearch} placeholder="Buscar por nome ou email" />
        <span className="ml-auto text-xs whitespace-nowrap text-sage">{plural(users.length, "usuário", "usuários")}</span>
      </div>
      {loading ? (
        <Loading />
      ) : users.length ? (
        <Panel>
          <Table
            rows={users}
            rowKey={(user) => user.id}
            columns={[
              {
                title: "Pessoa",
                render: (user) => (
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-[30px] items-center justify-center rounded-full bg-[#e3ecd8] text-[9px] font-[650] text-forest">
                      {user.name.slice(0, 2).toUpperCase()}
                    </span>
                    <strong className="font-[550]">{user.name}</strong>
                  </div>
                ),
              },
              {
                title: "Contato",
                render: (user) => (
                  <>
                    {user.email}
                    <span className="mt-[5px] block text-xs text-sage">{user.phone || "Telefone não informado"}</span>
                  </>
                ),
              },
              { title: "Perfil", render: (user) => roleLabel[user.role] },
              {
                title: "Situação",
                render: (user) => <Badge tone={user.active ? "success" : "muted"}>{user.active ? "Ativo" : "Inativo"}</Badge>,
              },
              {
                title: <span className="sr-only">Ações</span>,
                render: (user) => (
                  <IconButton aria-label={`Gerenciar acesso de ${user.name}`} onClick={() => handleEdit(user)}>
                    <Settings2 size={18} />
                  </IconButton>
                ),
              },
            ]}
          />
        </Panel>
      ) : (
        <Empty title="Nenhum usuário encontrado" description="Ajuste a pesquisa." />
      )}
    </>
  );
}
