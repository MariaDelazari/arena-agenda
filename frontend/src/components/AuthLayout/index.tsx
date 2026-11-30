import type { ReactNode } from "react";

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

function Brand() {
  return (
    <div className="flex items-center gap-3 text-white">
      <img src="/arena-logo.svg" alt="" className="size-10" />
      <div className="leading-tight">
        <p className="text-base font-semibold">Arena Fácil</p>
        <p className="text-xs text-white/75">Ginásios públicos de Perobal</p>
      </div>
    </div>
  );
}

export function AuthLayout({ eyebrow, title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="relative min-h-svh lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(480px,2fr)]">
      <aside className="absolute inset-0 overflow-hidden bg-primary-deep lg:relative">
        <img src="/login.jpg" alt="" className="absolute inset-0 size-full object-cover object-[center_60%]" />
        <div className="absolute inset-0 bg-black/55 lg:bg-linear-to-t lg:from-black/80 lg:via-black/20 lg:to-black/30" />
        <div className="absolute inset-0 hidden flex-col justify-between p-12 text-white lg:flex xl:p-16">
          <Brand />
          <div className="max-w-xl">
            <p className="mb-3 text-3xl leading-tight font-semibold xl:text-4xl">Reserve horários nos ginásios públicos de Perobal.</p>
            <p className="text-base text-white/85 xl:text-lg">Consulte a agenda da semana, escolha um horário livre e acompanhe suas reservas.</p>
            <p className="mt-10 text-xs text-white/60">© {new Date().getFullYear()} Arena Fácil</p>
          </div>
        </div>
      </aside>

      <main className="relative flex min-h-svh flex-col items-center justify-center px-4 py-10 sm:px-8 lg:bg-white">
        <div className="mb-6 lg:hidden">
          <Brand />
        </div>
        <div className="w-full max-w-100 rounded-lg bg-white p-6 shadow-xl sm:p-8 lg:max-w-md lg:p-0 lg:shadow-none xl:text-base xl:[&_input]:text-base xl:[&_label]:text-base xl:[&_button]:text-base [&_button[type=submit]]:h-11 [&_input:not([type=checkbox])]:h-11">
          <p className="mb-1 text-xs font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>
          <h1 className="mb-1 text-2xl xl:text-3xl">{title}</h1>
          <p className="mb-7 text-muted">{subtitle}</p>
          {children}
          <p className="mt-6 border-t border-line-soft pt-5 text-center text-muted">{footer}</p>
        </div>
        <p className="mt-6 text-xs text-white/70 lg:hidden">© {new Date().getFullYear()} Arena Fácil</p>
      </main>
    </div>
  );
}
