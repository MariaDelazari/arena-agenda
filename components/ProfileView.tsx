"use client";
import { useState, type FormEvent } from "react";
import { LockKeyhole, UserRound } from "lucide-react";
import { api, messageOf } from "../lib/api";
import type { User } from "../lib/types";
import { Alert, PageHeader } from "./ui";
export function ProfileView({
  user,
  onNotice,
  onUpdated,
  onPasswordChanged,
}: {
  user: User;
  onNotice: (message: string) => void;
  onUpdated: () => void;
  onPasswordChanged: () => void;
}) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      await api("profile", {
        method: "PATCH",
        body: { name, phone, version: user.version },
      });
      onUpdated();
      onNotice("Perfil atualizado.");
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  }
  async function change(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      await api("auth/password", {
        method: "POST",
        body: { currentPassword, password },
      });
      onPasswordChanged();
      onNotice("Senha alterada. Entre novamente com a nova senha.");
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeader
        eyebrow="MINHA CONTA"
        title="Seu perfil, sempre atualizado."
        description="Cuide dos seus dados de contato e da segurança da conta."
      />
      <Alert message={error} />
      <div className="settings-grid">
        <section className="panel">
          <div className="panel-heading">
            <h2>
              <UserRound size={20} />
              Dados pessoais
            </h2>
          </div>
          <form className="panel-body" onSubmit={save}>
            <label>
              Nome
              <input
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                maxLength={100}
                required
              />
            </label>
            <label>
              Email
              <input type="email" value={user.email} disabled />
            </label>
            <p className="field-help">
              O email vem da identidade autenticada da plataforma.
            </p>
            <label>
              Telefone <span className="optional">opcional</span>
              <input
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={30}
              />
            </label>
            <button className="button primary" disabled={busy}>
              {busy ? "Salvando…" : "Salvar perfil"}
            </button>
          </form>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2>
              <LockKeyhole size={20} />
              Alterar senha
            </h2>
          </div>
          <form className="panel-body" onSubmit={change}>
            <label>
              Senha atual
              <input
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </label>
            <label>
              Nova senha
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={12}
                maxLength={72}
                required
              />
            </label>
            <p className="field-help">
              Use pelo menos 12 caracteres. Após a alteração, todas as sessões
              da aplicação serão encerradas.
            </p>
            <button className="button secondary" disabled={busy}>
              {busy ? "Alterando…" : "Alterar senha"}
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
