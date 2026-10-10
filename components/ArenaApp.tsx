"use client";
import { useState } from "react";
import {
  CalendarDays,
  CalendarOff,
  ChevronRight,
  Clock3,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  UserRound,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import { api, messageOf } from "../lib/api";
import { useResource } from "../lib/hooks";
import type { AuthState, Entry, User } from "../lib/types";
import { AgendaView } from "./AgendaView";
import { AuthScreen } from "./AuthScreen";
import { EntriesView } from "./EntriesView";
import { GymsView } from "./GymsView";
import { Overview } from "./Overview";
import { ProfileView } from "./ProfileView";
import { ScheduleSettings } from "./ScheduleSettings";
import { UsersView } from "./UsersView";
import { Alert, CourtMark, Loading, Notice } from "./ui";
type Page =
  | "overview"
  | "agenda"
  | "bookings"
  | "gyms"
  | "hours"
  | "blocks"
  | "users"
  | "profile";
const labels: Record<Page, string> = {
  overview: "Visão geral",
  agenda: "Agenda",
  bookings: "Agendamentos",
  gyms: "Ginásios",
  hours: "Funcionamento",
  blocks: "Bloqueios",
  users: "Usuários",
  profile: "Meu perfil",
};
export function ArenaApp() {
  const auth = useResource<AuthState>("auth/me");
  const [notice, setNotice] = useState("");
  return (
    <>
      {auth.loading && !auth.data ? (
        <div className="boot-screen">
          <span className="brand-symbol">
            <CourtMark />
          </span>
          <h1>arena.</h1>
          <Loading text="Preparando sua agenda…" />
        </div>
      ) : auth.error ? (
        <div className="boot-screen">
          <Alert message={auth.error} />
          <button className="button primary" onClick={auth.refresh}>
            Tentar novamente
          </button>
        </div>
      ) : auth.data?.user ? (
        <Workspace
          key={auth.data.user.id}
          user={auth.data.user}
          onAuthChange={auth.refresh}
          onNotice={(message) => {
            setNotice(message);
            auth.refresh();
          }}
        />
      ) : auth.data ? (
        <AuthScreen onAuthenticated={auth.refresh} />
      ) : null}
      {notice && <Notice message={notice} onClose={() => setNotice("")} />}
    </>
  );
}
function Workspace({
  user,
  onAuthChange,
  onNotice,
}: {
  user: User;
  onAuthChange: () => void;
  onNotice: (message: string) => void;
}) {
  const admin = user.role === "ADMIN";
  const [page, setPage] = useState<Page>(admin ? "overview" : "agenda");
  const [menu, setMenu] = useState(false);
  const [gymId, setGymId] = useState<string>();
  const [editing, setEditing] = useState<Entry>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  function navigate(next: Page) {
    setPage(next);
    setMenu(false);
    setError(undefined);
    if (next !== "agenda") setEditing(undefined);
  }
  function book(id?: string) {
    setGymId(id);
    setEditing(undefined);
    navigate("agenda");
  }
  const mainNav = [
    ...(admin ? [{ page: "overview" as Page, icon: LayoutDashboard }] : []),
    { page: "agenda" as Page, icon: CalendarDays },
    { page: "bookings" as Page, icon: Clock3 },
    { page: "gyms" as Page, icon: Warehouse },
  ];
  const adminNav = [
    { page: "hours" as Page, icon: Clock3 },
    { page: "blocks" as Page, icon: CalendarOff },
    { page: "users" as Page, icon: Users },
  ];
  async function signOut() {
    setBusy(true);
    setError(undefined);
    try {
      await api("auth/logout", { method: "POST", body: {} });
      onAuthChange();
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="app-shell">
      {menu && (
        <button
          className="sidebar-backdrop"
          aria-label="Fechar navegação"
          onClick={() => setMenu(false)}
        />
      )}
      <aside className={`sidebar ${menu ? "open" : ""}`}>
        <button
          className="brand"
          onClick={() => navigate(admin ? "overview" : "agenda")}
          aria-label="Arena, página inicial"
        >
          <span className="brand-symbol">
            <CourtMark small />
          </span>
          <span>
            arena<span className="brand-dot">.</span>
          </span>
        </button>
        <div className="sidebar-subtitle">GESTÃO DE ESPAÇOS ESPORTIVOS</div>
        <div className="sidebar-content">
          <div className="nav-label">PRINCIPAL</div>
          <nav aria-label="Navegação principal">
            {mainNav.map(({ page: p, icon: Icon }) => (
              <button
                key={p}
                className={`nav-item ${page === p ? "active" : ""}`}
                aria-current={page === p ? "page" : undefined}
                onClick={() => navigate(p)}
              >
                <Icon size={19} />
                {labels[p]}
                {page === p && <ChevronRight size={15} />}
              </button>
            ))}
          </nav>
          {admin && (
            <>
              <div className="nav-label admin-label">ADMINISTRAÇÃO</div>
              <nav aria-label="Administração">
                {adminNav.map(({ page: p, icon: Icon }) => (
                  <button
                    key={p}
                    className={`nav-item ${page === p ? "active" : ""}`}
                    aria-current={page === p ? "page" : undefined}
                    onClick={() => navigate(p)}
                  >
                    <Icon size={19} />
                    {labels[p]}
                  </button>
                ))}
              </nav>
            </>
          )}
          <div className="sidebar-note">
            <div className="note-court">
              <CourtMark small />
            </div>
            <strong>
              O esporte merece
              <br />
              uma agenda à altura.
            </strong>
            <p>
              Horários claros.
              <br />
              Espaços bem aproveitados.
            </p>
          </div>
        </div>
        <div className="sidebar-bottom">
          <button className="user-card" onClick={() => navigate("profile")}>
            <span className="avatar">
              {user.name.slice(0, 2).toUpperCase()}
            </span>
            <span>
              <strong>{user.name}</strong>
              <small>{admin ? "Administrador" : "Usuário"}</small>
            </span>
            <UserRound size={16} />
          </button>
          <button className="signout" onClick={signOut} disabled={busy}>
            <LogOut size={15} />
            {busy ? "Saindo…" : "Sair da aplicação"}
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              aria-label={menu ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
            <span className="breadcrumb">
              Arena <ChevronRight size={13} />
              <strong>{labels[page]}</strong>
            </span>
          </div>
          <div className="topbar-right">
            <span className="access-tag">
              <ShieldCheck size={15} />
              {admin ? "Administração" : "Minha conta"}
            </span>
            <button className="button primary small" onClick={() => book()}>
              <Plus size={16} />
              Nova reserva
            </button>
          </div>
        </header>
        <main id="main-content" className="main-content">
          <Alert message={error} />
          {page === "overview" && admin && (
            <Overview
              onGyms={() => navigate("gyms")}
              onBook={() => book()}
              onEntries={() => navigate("bookings")}
            />
          )}{" "}
          {page === "agenda" && (
            <AgendaView
              initialGymId={gymId}
              editing={editing}
              onDone={(entry) => {
                navigate("bookings");
                onNotice(
                  `Reserva ${editing ? "remarcada" : "confirmada"}: ${entry.gymName}.`,
                );
              }}
              onBack={() => navigate("gyms")}
              onGyms={() => navigate("gyms")}
            />
          )}{" "}
          {page === "gyms" && (
            <GymsView
              user={user}
              onBook={book}
              onHours={(id) => {
                setGymId(id);
                navigate("hours");
              }}
              onNotice={onNotice}
            />
          )}{" "}
          {page === "bookings" && (
            <EntriesView
              user={user}
              onNew={() => book()}
              onEdit={(entry) => {
                setEditing(entry);
                setGymId(entry.gymId);
                navigate("agenda");
              }}
              onNotice={onNotice}
            />
          )}{" "}
          {page === "hours" && admin && (
            <ScheduleSettings
              key={gymId}
              initialGymId={gymId}
              onNotice={onNotice}
            />
          )}{" "}
          {page === "blocks" && admin && (
            <EntriesView
              user={user}
              blocks
              onNew={() => {}}
              onEdit={() => {}}
              onNotice={onNotice}
            />
          )}{" "}
          {page === "users" && admin && <UsersView onNotice={onNotice} />}{" "}
          {page === "profile" && (
            <ProfileView
              user={user}
              onNotice={onNotice}
              onUpdated={onAuthChange}
              onPasswordChanged={onAuthChange}
            />
          )}
        </main>
        <footer className="workspace-footer">
          <span>
            arena. <span>Esporte em movimento.</span>
          </span>
          <span>Horários locais de cada ginásio · Grade de 30 minutos</span>
        </footer>
      </div>
    </div>
  );
}
