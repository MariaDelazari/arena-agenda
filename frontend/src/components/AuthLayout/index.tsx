import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { Brand } from "../CourtMark";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  const tab = ({ isActive }: { isActive: boolean }) =>
    `rounded-[9px] px-3 py-[9px] text-center font-semibold ${isActive ? "bg-forest text-white" : "text-muted"}`;

  return (
    <div className="grid min-h-svh grid-cols-[40%_60%] bg-[#fafbf7] max-md:grid-cols-1">
      <section className="flex flex-col justify-between bg-forest px-12 py-10 text-white max-md:gap-6 max-md:px-6 max-md:py-8">
        <Brand />
        <div className="max-w-[360px]">
          <h1 className="text-[28px] leading-tight">Agendamento de ginásios públicos</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#bed1c4]">
            Consulte os horários livres dos ginásios de Perobal e faça sua reserva.
          </p>
        </div>
        <span />
      </section>
      <section className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-[380px]">
          <h2 className="text-[26px]">{title}</h2>
          <p className="mt-2 mb-6 text-[13px] text-muted">{description}</p>
          <nav className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-line bg-white p-1" aria-label="Acesso">
            <NavLink to="/login" className={tab}>
              Entrar
            </NavLink>
            <NavLink to="/cadastro" className={tab}>
              Criar conta
            </NavLink>
          </nav>
          {children}
        </div>
      </section>
    </div>
  );
}
