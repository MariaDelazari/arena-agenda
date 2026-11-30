import {
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  Contact,
  HandHeart,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  ShieldCheck,
  UsersRound,
  Warehouse,
} from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { PERMISSOES, type Permissao } from "../../constants/permissions";
import { useAuth } from "../../contexts/AuthProvider";
import { Loading } from "../../components/Loading";
import { useAppMessage } from "../../contexts/MessageProvider";
import { getApiErrorMessage } from "../../utils/apiError";
import { initials } from "../../utils/format";

interface ItemMenu {
  to: string;
  label: string;
  icon: LucideIcon;
  permission?: Permissao;
}

const MENU: { title?: string; items: ItemMenu[] }[] = [
  {
    items: [
      { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, permission: PERMISSOES.DASHBOARD_VISUALIZAR },
      { to: "/agendamentos", label: "Agendamentos", icon: CalendarDays },
      { to: "/ginasios", label: "Ginásios", icon: Warehouse },
    ],
  },
  {
    title: "Pessoas",
    items: [
      { to: "/pessoas", label: "Todas as pessoas", icon: UsersRound, permission: PERMISSOES.PESSOAS_VISUALIZAR },
      { to: "/funcionarios", label: "Funcionários", icon: BriefcaseBusiness, permission: PERMISSOES.FUNCIONARIOS_VISUALIZAR },
      { to: "/clientes", label: "Clientes", icon: Contact, permission: PERMISSOES.CLIENTES_VISUALIZAR },
      { to: "/patrocinadores", label: "Patrocinadores", icon: HandHeart, permission: PERMISSOES.PATROCINADORES_VISUALIZAR },
    ],
  },
  {
    title: "Administração",
    items: [
      { to: "/funcionamento", label: "Funcionamento", icon: Clock3, permission: PERMISSOES.FUNCIONAMENTO_CONFIGURAR },
      { to: "/grupos-permissao", label: "Grupos de permissão", icon: ShieldCheck, permission: PERMISSOES.GRUPOS_PERMISSAO_VISUALIZAR },
    ],
  },
];


export function AppLayout() {
  const { user, can, signOut } = useAuth();
  const sections = MENU.map((section) => ({ ...section, items: section.items.filter((item) => !item.permission || can(item.permission)) })).filter(
    (section) => section.items.length,
  );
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
        `flex items-center gap-3 rounded-md px-3 py-2 ${isActive ? "bg-white/15 font-semibold text-white" : "text-white/75 hover:bg-white/10 hover:text-white"}`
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
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-primary-deep text-white transition-transform lg:translate-x-0 ${menuAberto ? "translate-x-0" : "-translate-x-full"}`}
      >
        <Link to="/" onClick={() => setMenuAberto(false)} className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <img src="/arena-logo.svg" alt="" className="size-9" />
          <span className="leading-tight">
            <span className="block text-base font-semibold">Arena Fácil</span>
            <span className="block text-xs text-white/60">Ginásios públicos de Perobal</span>
          </span>
        </Link>
        <nav aria-label="Menu" className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {sections.map((section) => (
            <div key={section.title ?? "principal"} className="flex flex-col gap-1">
              {section.title && <span className="mt-5 mb-1 px-3 text-xs font-semibold tracking-wide text-white/50 uppercase">{section.title}</span>}
              {section.items.map(renderItem)}
            </div>
          ))}
        </nav>
        <div className="flex items-center gap-2 border-t border-white/10 p-3">
          <NavLink
            to="/perfil"
            onClick={() => setMenuAberto(false)}
            className={({ isActive }) => `flex min-w-0 flex-1 items-center gap-3 rounded-md px-2 py-2 ${isActive ? "bg-white/15" : "hover:bg-white/10"}`}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-semibold">{initials(user!.name)}</span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-medium">{user!.name}</span>
              <span className="block truncate text-xs text-white/60">{user!.email}</span>
            </span>
          </NavLink>
          <button aria-label="Sair" title="Sair" className="flex size-9 shrink-0 items-center justify-center rounded-md text-white/75 hover:bg-white/10 hover:text-white" onClick={handleSignOut}>
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:ml-64">
        <header className="flex h-14 items-center gap-3 bg-primary-deep px-4 text-white lg:hidden">
          <button aria-label="Abrir menu" onClick={() => setMenuAberto(true)}>
            <Menu size={22} />
          </button>
          <img src="/arena-logo.svg" alt="" className="size-7" />
          <span className="font-semibold">Arena Fácil</span>
        </header>
        <main id="main-content" className="w-full flex-1 px-4 py-6 lg:px-7">
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </main>
        <footer className="border-t border-line bg-white">
          <div className="flex justify-between px-4 py-3 text-xs text-muted lg:px-7">
            <span>Arena Fácil — agendamento de ginásios</span>
            <span>Horários de Brasília</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
