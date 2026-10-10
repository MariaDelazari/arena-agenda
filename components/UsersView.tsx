"use client";
import { useState } from "react";
import { Settings2 } from "lucide-react";
import { api, messageOf } from "../lib/api";
import { useResource } from "../lib/hooks";
import type { User } from "../lib/types";
import { Alert, Empty, Loading, Modal, PageHeader, SearchBox } from "./ui";
export function UsersView({
  onNotice,
}: {
  onNotice: (message: string) => void;
}) {
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<User>();
  const users = useResource<User[]>(`users?q=${encodeURIComponent(q)}`);
  return (
    <>
      <PageHeader
        eyebrow="ADMINISTRAÇÃO / PESSOAS"
        title="Pessoas certas. Acessos definidos."
        description="Gerencie os perfis cadastrados e as permissões de operação."
      />
      <div className="toolbar">
        <SearchBox
          value={q}
          onChange={setQ}
          placeholder="Buscar por nome ou email"
        />
        <span className="result-count">{users.data?.length ?? 0} usuários</span>
      </div>
      <Alert message={users.error} />
      {users.loading ? (
        <Loading />
      ) : users.data?.length ? (
        <div className="panel table-panel">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Pessoa</th>
                  <th>Contato</th>
                  <th>Perfil</th>
                  <th>Situação</th>
                  <th>
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.data.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="person-cell">
                        <span className="avatar">
                          {u.name.slice(0, 2).toUpperCase()}
                        </span>
                        <strong>{u.name}</strong>
                      </div>
                    </td>
                    <td>
                      {u.email}
                      <span className="table-secondary">
                        {u.phone || "Telefone não informado"}
                      </span>
                    </td>
                    <td>{u.role === "ADMIN" ? "Administrador" : "Usuário"}</td>
                    <td>
                      <span
                        className={`badge ${u.active ? "success" : "muted"}`}
                      >
                        {u.active ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="icon-button"
                        aria-label={`Gerenciar acesso de ${u.name}`}
                        onClick={() => setEditing(u)}
                      >
                        <Settings2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <Empty
          title="Nenhum usuário encontrado"
          description="Ajuste a pesquisa. Novas pessoas aparecem depois de concluir o cadastro."
        />
      )}
      {editing && (
        <Modal
          title="Gerenciar acesso"
          description={editing.name}
          onClose={() => setEditing(undefined)}
        >
          <AccessForm
            user={editing}
            onSaved={() => {
              setEditing(undefined);
              users.refresh();
              onNotice(
                "Permissões atualizadas. As sessões anteriores foram encerradas.",
              );
            }}
            onClose={() => setEditing(undefined)}
          />
        </Modal>
      )}
      <p className="field-help">
        O acesso ao site segue a configuração de compartilhamento. Cada pessoa
        autorizada conclui seu próprio cadastro.
      </p>
    </>
  );
}
function AccessForm({
  user,
  onSaved,
  onClose,
}: {
  user: User;
  onSaved: () => void;
  onClose: () => void;
}) {
  const [role, setRole] = useState(user.role);
  const [active, setActive] = useState(user.active);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  async function save() {
    setBusy(true);
    setError(undefined);
    try {
      await api(`users/${user.id}`, {
        method: "PATCH",
        body: { role, active, version: user.version },
      });
      onSaved();
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <label>
        Perfil
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as User["role"])}
        >
          <option value="USER">Usuário — gerencia suas reservas</option>
          <option value="ADMIN">Administrador — gerencia a operação</option>
        </select>
      </label>
      <label className="checkbox-field">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
        />
        Conta ativa
      </label>
      <p className="field-help">
        A inativação exige resolver reservas futuras. É necessário manter um
        administrador ativo.
      </p>
      <Alert message={error} />
      <div className="form-actions">
        <button className="button secondary" disabled={busy} onClick={onClose}>
          Voltar
        </button>
        <button className="button primary" disabled={busy} onClick={save}>
          {busy ? "Salvando…" : "Confirmar alteração"}
        </button>
      </div>
    </>
  );
}
