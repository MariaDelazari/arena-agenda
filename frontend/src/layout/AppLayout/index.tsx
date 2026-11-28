import { LogOut, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthProvider";
import { useAppMessage } from "../../contexts/MessageProvider";
import { getApiErrorMessage } from "../../utils/apiError";

interface ItemMenu {
  to: string;
  label: string;
  adminOnly?: boolean;
}

const MENU: ItemMenu[] = [
  { to: "/visao-geral", label: "Visão geral", adminOnly: true },
  { to: "/agenda", label: "Agenda" },
  { to: "/reservas", label: "Reservas" },
  { to: "/ginasios", label: "Ginásios" },
  { to: "/funcionamento", label: "Funcionamento", adminOnly: true },
  { to: "/bloqueios", label: "Bloqueios", adminOnly: true },
  { to: "/usuarios", label: "Usuários", adminOnly: true },
];

export function AppLayout() {
  const { user, isAdmin, signOut } = useAuth();
  const message = useAppMessage();
  const [menuAberto, setMenuAberto] = useState(false);
  const itens = MENU.filter((item) => isAdmin || !item.adminOnly);

  useEffect(() => message.clear(), [message]);

  async function handleSignOut() {
    try {
      await signOut();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível sair."));
    }
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded px-3 py-2 lg:py-1.5 ${isActive ? "bg-white/15 font-semibold text-white" : "text-white/85 hover:bg-white/10 hover:text-white"}`;

  return (
    <div className="flex min-h-svh flex-col">
      <header className="bg-primary text-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
          <Link to="/" className="text-base font-semibold whitespace-nowrap">
            Arena Fácil
          </Link>
          <nav aria-label="Menu principal" className="hidden flex-1 items-center gap-1 lg:flex">
            {itens.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-4 lg:flex">
            <NavLink to="/perfil" className="text-white/85 hover:text-white hover:underline">
              {user!.name}
            </NavLink>
            <button className="flex items-center gap-1.5 text-white/85 hover:text-white" onClick={handleSignOut}>
              <LogOut size={16} />
              Sair
            </button>
          </div>
          <button
            className="ml-auto lg:hidden"
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuAberto(!menuAberto)}
          >
            {menuAberto ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {menuAberto && (
          <nav aria-label="Menu" className="border-t border-white/15 px-4 py-2 lg:hidden" onClick={() => setMenuAberto(false)}>
            {itens.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
            <NavLink to="/perfil" className={linkClass}>
              Meu perfil ({user!.name})
            </NavLink>
            <button className="block w-full rounded px-3 py-2 text-left text-white/85 hover:bg-white/10" onClick={handleSignOut}>
              Sair
            </button>
          </nav>
        )}
      </header>
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-6xl justify-between px-4 py-3 text-xs text-muted">
          <span>Arena Fácil — agendamento de ginásios</span>
          <span>Horários de Brasília</span>
        </div>
      </footer>
    </div>
  );
}
