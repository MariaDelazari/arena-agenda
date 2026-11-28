import type { ReactNode } from "react";
import { CalendarDays, CalendarCheck, Clock, Repeat } from "lucide-react";

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

const features = [
  { icon: CalendarDays, text: "Agenda semanal de cada ginásio" },
  { icon: Clock, text: "Horários livres sempre atualizados" },
  { icon: CalendarCheck, text: "Reserva confirmada na hora" },
  { icon: Repeat, text: "Cancelamento e remarcação online" },
];

function Brand({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img src="/favicon.svg" alt="" className="size-10" />
      <div className="leading-tight">
        <p className={`text-base font-semibold ${light ? "text-white" : "text-ink"}`}>Arena Fácil</p>
        <p className={`text-xs ${light ? "text-white/70" : "text-muted"}`}>Ginásios públicos de Perobal</p>
      </div>
    </div>
  );
}

function CourtLines({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 600 340" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <rect x="10" y="10" width="580" height="320" rx="4" />
      <path d="M300 10v320" />
      <circle cx="300" cy="170" r="50" />
      <circle cx="300" cy="170" r="4" fill="currentColor" />
      <rect x="10" y="110" width="90" height="120" />
      <rect x="500" y="110" width="90" height="120" />
      <path d="M10 60a150 150 0 0 1 0 220M590 60a150 150 0 0 0 0 220" />
    </svg>
  );
}

export function AuthLayout({ eyebrow, title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,7fr)_minmax(440px,5fr)]">
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-primary to-primary-deep text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <CourtLines className="absolute -right-48 -bottom-36 w-205 rotate-[-8deg] text-accent/15" />
        <Brand light />
        <div className="relative max-w-lg">
          <p className="mb-4 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
            Agendamento de espaços esportivos
          </p>
          <p className="mb-4 text-4xl leading-tight font-semibold">
            Reserve o ginásio para o seu time <span className="text-accent">em poucos passos.</span>
          </p>
          <p className="mb-8 text-base text-white/75">
            Consulte a agenda da semana, escolha um horário livre e acompanhe suas reservas em um só lugar.
          </p>
          <ul className="grid gap-3 rounded-lg border border-white/15 bg-white/7 p-5 backdrop-blur-sm">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/90">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent/15 text-accent">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-white/60">© {new Date().getFullYear()} Arena Fácil</p>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="mb-8 lg:hidden">
          <Brand />
        </div>
        <div className="w-full max-w-100 rounded-lg border border-line bg-white p-6 shadow-sm sm:p-8 [&_button[type=submit]]:h-10 [&_input:not([type=checkbox])]:h-10">
          <p className="mb-1 text-xs font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>
          <h1 className="mb-1 text-2xl">{title}</h1>
          <p className="mb-6 text-muted">{subtitle}</p>
          {children}
          <p className="mt-6 border-t border-line-soft pt-5 text-center text-muted">{footer}</p>
        </div>
      </main>
    </div>
  );
}
