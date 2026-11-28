import {
  CalendarDays,
  CalendarOff,
  ChevronRight,
  Clock3,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  Plus,
  ShieldCheck,
  UserRound,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { buttonClass, IconButton } from "../../components/buttons";
import { Brand, CourtMark } from "../../components/CourtMark";
import { useAuth } from "../../contexts/AuthProvider";
import { useAppMessage } from "../../contexts/MessageProvider";
import { getApiErrorMessage } from "../../utils/apiError";

interface ItemMenu {
  to: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

const MENU_PRINCIPAL: ItemMenu[] = [
  { to: "/visao-geral", label: "Visão geral", icon: LayoutDashboard, adminOnly: true },
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/agendamentos", label: "Agendamentos", icon: Clock3 },
  { to: "/ginasios", label: "Ginásios", icon: Warehouse },
];

const MENU_ADMINISTRACAO: ItemMenu[] = [
  { to: "/funcionamento", label: "Funcionamento", icon: Clock3 },
  { to: "/bloqueios", label: "Bloqueios", icon: CalendarOff },
  { to: "/usuarios", label: "Usuários", icon: Users },
];

const TITULOS: Record<string, string> = Object.fromEntries(
  [...MENU_PRINCIPAL, ...MENU_ADMINISTRACAO, { to: "/perfil", label: "Meu perfil" }].map((item) => [item.to, item.label]),
);

const navLabel = "mx-[13px] mb-[13px] text-[10px] font-semibold tracking-[1.7px] text-[#a2b79d]";

export function AppLayout() {
  const { user, isAdmin, signOut } = useAuth();
  const message = useAppMessage();
  const { pathname } = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const fechar = () => setMenuAberto(false);
  const titulo = TITULOS[`/${pathname.split("/")[1]}`] ?? "Arena";

  async function handleSignOut() {
    setSaindo(true);
    try {
      await signOut();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível sair."));
      setSaindo(false);
    }
  }

  const renderItem = ({ to, label, icon: Icon }: ItemMenu) => (
    <NavLink
      key={to}
      to={to}
      onClick={fechar}
      className={({ isActive }) =>
        `mb-1 flex w-full items-center gap-[11px] rounded-lg px-[13px] py-3 text-[13px] transition ${
          isActive ? "bg-lime font-[650] text-[#183b2b]" : "text-[#b8ccbd] hover:bg-white/[.03] hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={19} />
          {label}
          {isActive && <ChevronRight size={15} className="ml-auto" />}
        </>
      )}
    </NavLink>
  );

  return (
    <div className="flex min-h-svh">
      {menuAberto && (
        <button className="fixed inset-0 z-[45] bg-[#132f2366] md:hidden" aria-label="Fechar navegação" onClick={fechar} />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[250px] flex-col bg-forest-deep px-5 py-[30px] text-[#c5d0c7] transition-transform md:w-[200px] md:translate-x-0 md:px-[15px] md:pt-[27px] md:pb-[15px] xl:w-[235px] xl:px-[21px] xl:pt-[29px] xl:pb-4 ${menuAberto ? "translate-x-0" : "-translate-x-full"}`}
      >
        <Link to="/" onClick={fechar} aria-label="Arena, página inicial" className="ml-[5px] text-white">
          <Brand />
        </Link>
        <div className="mx-[5px] mt-[18px] mb-[34px] text-[10px] tracking-[0.6px] text-[#a4b9a4]">GESTÃO DE ESPAÇOS ESPORTIVOS</div>
        <div className="flex-1 overflow-auto [scrollbar-width:thin]">
          <div className={navLabel}>PRINCIPAL</div>
          <nav aria-label="Navegação principal">{MENU_PRINCIPAL.filter((item) => isAdmin || !item.adminOnly).map(renderItem)}</nav>
          {isAdmin && (
            <>
              <div className={`${navLabel} mt-[35px]`}>ADMINISTRAÇÃO</div>
              <nav aria-label="Administração">{MENU_ADMINISTRACAO.map(renderItem)}</nav>
            </>
          )}
          <div className="mt-10 rounded-[11px] border border-[#3b5d4333] bg-[#f0ffd205] px-3.5 py-[17px] md:mt-[65px]">
            <CourtMark size={28} className="text-[#95b475]" />
            <strong className="mt-[9px] block text-[13px] leading-[1.6] font-medium text-[#d6e2cc]">
              O esporte merece
              <br />
              uma agenda à altura.
            </strong>
            <p className="mt-[7px] text-[10px] leading-[1.8] text-[#7d9b85]">
              Horários claros.
              <br />
              Espaços bem aproveitados.
            </p>
          </div>
        </div>
        <div className="mt-5 border-t border-white/[.06] pt-5">
          <Link to="/perfil" onClick={fechar} className="flex w-full items-center gap-2.5 text-left">
            <span className="flex size-[35px] shrink-0 items-center justify-center rounded-full bg-[#35533a] text-[11px] font-[650] text-[#d8e7c6]">
              {user!.name.slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block truncate text-[11px] font-[550] text-[#eef1e8]">{user!.name}</strong>
              <small className="mt-0.5 block text-[9px] text-[#809b86]">{isAdmin ? "Administrador" : "Usuário"}</small>
            </span>
            <UserRound size={16} />
          </Link>
          <button className="mx-1 mt-3.5 flex items-center gap-[9px] text-[10px] text-[#8aa58f]" onClick={handleSignOut} disabled={saindo}>
            <LogOut size={15} />
            {saindo ? "Saindo…" : "Sair da aplicação"}
          </button>
        </div>
      </aside>

      <div className="flex w-full min-w-0 flex-col md:ml-[200px] md:w-[calc(100%-200px)] xl:ml-[235px] xl:w-[calc(100%-235px)]">
        <header className="flex h-[65px] items-center justify-between border-b border-line bg-white px-[17px] md:h-[76px] md:px-[22px] xl:px-[25px] 2xl:px-[50px]">
          <div className="flex items-center gap-2 md:gap-5">
            <IconButton
              className="md:hidden"
              aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMenuAberto(!menuAberto)}
            >
              {menuAberto ? <X /> : <Menu />}
            </IconButton>
            <span className="flex items-center gap-3 text-[11px] text-[#8a9587]">
              Arena <ChevronRight size={13} />
              <strong className="font-medium text-[#455144]">{titulo}</strong>
            </span>
          </div>
          <div className="flex items-center gap-3 lg:gap-5">
            <span className="hidden items-center gap-[7px] text-[10px] text-[#6e7c66] lg:flex">
              <ShieldCheck size={15} />
              {isAdmin ? "Administração" : "Minha conta"}
            </span>
            <Link className={buttonClass("primary", { small: true })} to="/agenda">
              <Plus size={16} />
              Nova reserva
            </Link>
          </div>
        </header>
        <main id="main-content" className="mx-auto w-full max-w-[1700px] flex-1 px-[19px] pt-7 pb-[30px] md:px-[22px] xl:px-[25px] xl:py-[30px] 2xl:px-[50px] 2xl:py-[42px]">
          <Outlet />
        </main>
        <footer className="flex items-center justify-between border-t border-line px-5 py-5 text-[9px] text-[#9aa18d] xl:px-[38px]">
          <span className="text-sm font-[650] text-[#506747]">
            arena. <span className="ml-3 text-[9px] font-normal text-[#8c9784]">Esporte em movimento.</span>
          </span>
          <span className="max-lg:hidden">Horário de Brasília · Grade de 30 minutos</span>
        </footer>
      </div>
    </div>
  );
}
