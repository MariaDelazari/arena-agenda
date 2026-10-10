"use client";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  CalendarDays,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { api, messageOf } from "../lib/api";
import { Alert, CourtMark } from "./ui";

type Mode = "login" | "register";

export function AuthScreen({
  onAuthenticated,
}: {
  onAuthenticated: () => void;
}) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const register = mode === "register";

  function switchMode(next: Mode) {
    setMode(next);
    setError(undefined);
    setPassword("");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      await api(`auth/${mode}`, {
        method: "POST",
        body: register ? { name, email, password } : { email, password },
      });
      onAuthenticated();
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-story">
        <div className="brand">
          <span className="brand-symbol">
            <CourtMark small />
          </span>
          <span>
            arena<span className="brand-dot">.</span>
          </span>
        </div>
        <div className="auth-story-content">
          <span className="pill lime">ESPAÇO PARA O ESPORTE</span>
          <h1>
            Mais jogo.
            <br />
            Menos desencontro.
          </h1>
          <p>
            Uma agenda organizada para conectar pessoas, espaços e boas
            partidas.
          </p>
          <div className="court-art" aria-hidden="true">
            <div className="court-art-inner">
              <span />
              <i />
            </div>
            <div className="ball" />
          </div>
        </div>
        <div className="auth-assurance">
          <ShieldCheck size={19} /> Reservas protegidas. Disponibilidade real.
        </div>
      </section>
      <section className="auth-form-side">
        <span className="auth-caption">
          <CalendarDays size={17} /> GESTÃO DE GINÁSIOS
        </span>
        <div className="auth-form">
          <div className="eyebrow">BEM-VINDO À ARENA</div>
          <h2>
            {register
              ? "Seu próximo jogo começa aqui."
              : "Bom ter você de volta."}
          </h2>
          <p>
            {register
              ? "Crie sua conta para organizar horários e reservar seu espaço."
              : "Entre para consultar a agenda e seus agendamentos."}
          </p>
          <div className="segmented" role="tablist" aria-label="Acesso">
            <button
              type="button"
              role="tab"
              aria-selected={!register}
              className={!register ? "active" : ""}
              onClick={() => switchMode("login")}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={register}
              className={register ? "active" : ""}
              onClick={() => switchMode("register")}
            >
              Criar conta
            </button>
          </div>
          <form onSubmit={submit}>
            {register && (
              <label>
                Como podemos chamar você?
                <input
                  name="name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
            )}
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label>
              {register ? "Crie uma senha" : "Sua senha"}
              <input
                name="password"
                type="password"
                autoComplete={register ? "new-password" : "current-password"}
                minLength={register ? 12 : 1}
                maxLength={72}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {register && (
              <p className="field-help">Use pelo menos 12 caracteres.</p>
            )}
            <Alert message={error} />
            <button className="button primary full" disabled={busy}>
              {busy
                ? "Aguarde…"
                : register
                  ? "Criar minha conta"
                  : "Entrar na Arena"}
              <ArrowRight size={18} />
            </button>
          </form>
          <div className="auth-security">
            <LockKeyhole size={15} /> Acesso seguro e permissões por usuário.
          </div>
        </div>
        <footer>Agenda clara. Esporte em movimento.</footer>
      </section>
    </div>
  );
}
