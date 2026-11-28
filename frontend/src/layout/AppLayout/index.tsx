import {
  Ban,
  CalendarDays,
  ClipboardList,
  Clock3,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  UserRound,
  Users,
  Warehouse,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthProvider";
import { useAppMessage } from "../../contexts/MessageProvider";
import { getApiErrorMessage } from "../../utils/apiError";

interface ItemMenu {
  to: string;
  label: string;
  icon: LucideIcon;
}

const MENU_PRINCIPAL: ItemMenu[] = [
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/reservas", label: "Reservas", icon: ClipboardList },
  { to: "/ginasios", label: "Ginásios", icon: Warehouse },
];

const MENU_ADMINISTRACAO: ItemMenu[] = [
  { to: "/visao-geral", label: "Visão geral", icon: LayoutDashboard },
  { to: "/funcionamento", label: "Funcionamento", icon: Clock3 },
  { to: "/bloqueios", label: "Bloqueios", icon: Ban },
  { to: "/usuarios", label: "Usuários", icon: Users },
];

export function AppLayout() {
  const { user, isAdmin, signOut } = useAuth();
  const message = useAppMessage();
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => message.clear(), [message]);

  async function handleSignOut() {
    try {
      await signOut();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível sair."));
    }
  }

  const renderItem = ({ to, label, icon: Icon }: ItemMenu) => (
    <NavLink
      key={to}
      to={to}
      onClick={() => setMenuAberto(false)}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded px-3 py-2 ${isActive ? "bg-white/15 font-semibold text-white" : "text-white/80 hover:bg-white/10 hover:text-white"}`
      }
    >
      <Icon size={17} />
      {label}
    </NavLink>
  );

  return (
    <div className="flex min-h-svh">
      {menuAberto && <button className="fixed inset-0 z-40 bg-black/40 lg:hidden" aria-label="Fechar menu" onClick={() => setMenuAberto(false)} />}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col bg-primary text-white transition-transform lg:translate-x-0 ${menuAberto ? "translate-x-0" : "-translate-x-full"}`}
      >
        <Link to="/" onClick={() => setMenuAberto(false)} className="border-b border-white/15 px-5 py-4 text-base font-semibold">
          Arena Fácil
        </Link>
        <nav aria-label="Menu" className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {MENU_PRINCIPAL.map(renderItem)}
          {isAdmin && (
            <>
              <span className="mt-4 mb-1 px-3 text-xs text-white/60">Administração</span>
              {MENU_ADMINISTRACAO.map(renderItem)}
            </>
          )}
        </nav>
        <div className="flex flex-col gap-1 border-t border-white/15 p-3">
          {renderItem({ to: "/perfil", label: user!.name, icon: UserRound })}
          <button className="flex items-center gap-3 rounded px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white" onClick={handleSignOut}>
            <LogOut size={17} />
            Sair
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:ml-60">
        <header className="flex h-14 items-center gap-3 bg-primary px-4 text-white lg:hidden">
          <button aria-label="Abrir menu" onClick={() => setMenuAberto(true)}>
            <Menu size={22} />
          </button>
          <span className="font-semibold">Arena Fácil</span>
        </header>
        <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-8">
          <Outlet />
        </main>
        <footer className="border-t border-line bg-white">
          <div className="mx-auto flex max-w-6xl justify-between px-4 py-3 text-xs text-muted lg:px-8">
            <span>Arena Fácil — agendamento de ginásios</span>
            <span>Horários de Brasília</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
