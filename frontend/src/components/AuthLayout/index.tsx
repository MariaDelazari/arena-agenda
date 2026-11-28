import { CalendarDays, LockKeyhole, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { Brand } from "../CourtMark";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

const courtLine = "absolute border-[#a3c98455]";

export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  const tab = ({ isActive }: { isActive: boolean }) =>
    `rounded-[9px] px-3 py-[9px] text-center font-semibold ${isActive ? "bg-forest text-white" : "text-muted"}`;

  return (
    <div className="grid min-h-svh grid-cols-[48%_52%] bg-[#fafbf7] max-md:grid-cols-1">
      <section className="relative flex flex-col justify-between overflow-hidden bg-forest px-[54px] py-[46px] text-white max-xl:px-[35px] max-md:min-h-[220px] max-md:px-6 max-md:py-[25px]">
        <Brand className="self-start max-md:text-[27px]" />
        <div className="max-w-[490px] pt-[65px] max-md:max-w-[90%] max-md:pt-[25px]">
          <span className="inline-flex rounded-[5px] border border-[#daee9128] bg-[#daee911b] px-2.5 py-[7px] text-[10px] leading-none font-[650] tracking-[1.2px] text-lime max-md:hidden">
            ESPAÇO PARA O ESPORTE
          </span>
          <h1 className="mt-[26px] mb-[22px] text-[clamp(40px,4.4vw,65px)] leading-[1.08] tracking-[-2.6px] max-md:mt-0 max-md:mb-[13px] max-md:text-[35px] max-md:tracking-[-1.5px]">
            Mais jogo.
            <br />
            Menos desencontro.
          </h1>
          <p className="max-w-[340px] text-[15px] leading-[1.8] text-[#bed1c4] max-md:max-w-[280px] max-md:text-[11px]">
            Uma agenda organizada para conectar pessoas, espaços e boas partidas.
          </p>
          <div
            aria-hidden="true"
            className="relative mt-[45px] mb-2.5 h-[230px] w-[310px] [transform:perspective(600px)_rotateX(30deg)_rotateZ(-18deg)] rounded-xl border-2 border-[#89af8455] bg-linear-135 from-[#39634f55] to-[#183c3200] shadow-[25px_20px_0_#35614822] max-lg:h-[180px] max-lg:w-[220px] max-md:absolute max-md:-right-20 max-md:-bottom-[30px] max-md:m-0 max-md:opacity-30"
          >
            <span className={`${courtLine} inset-y-0 right-[15%] left-[15%] border-x`} />
            <span className={`${courtLine} inset-x-0 top-1/2 border-t`} />
            <span className={`${courtLine} top-1/4 right-[15%] left-[15%] h-1/2 border-y`} />
            <span className={`${courtLine} top-[calc(50%-42px)] left-[calc(50%-42px)] size-[84px] rounded-full border`} />
            <span className="absolute top-[20%] left-3/4 size-[54px] rounded-full bg-lime shadow-[0_10px_18px_#091c2b66]" />
          </div>
        </div>
        <div className="flex items-center gap-2.5 pt-[30px] text-[11px] text-[#bad0bf] max-md:hidden">
          <ShieldCheck size={19} className="text-lime" /> Reservas protegidas. Disponibilidade real.
        </div>
      </section>
      <section className="flex flex-col items-center justify-between px-[42px] pt-12 pb-[26px] max-md:px-[25px] max-md:py-[23px]">
        <span className="flex items-center gap-[9px] self-end text-[10px] tracking-[1.5px] text-[#7c8874]">
          <CalendarDays size={17} /> GESTÃO DE GINÁSIOS
        </span>
        <div className="my-[55px] w-full max-w-[380px] max-md:my-8">
          <div className="mb-2.5 text-[11px] font-[650] tracking-[1.5px] text-[#65765b]">BEM-VINDO À ARENA</div>
          <h2 className="mb-[13px] text-[30px] leading-[1.23] tracking-[-1.1px] max-md:text-[27px]">{title}</h2>
          <p className="mb-[30px] text-[13px] leading-[1.7] text-muted">{description}</p>
          <nav className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-line bg-white p-1" aria-label="Acesso">
            <NavLink to="/login" className={tab}>
              Entrar
            </NavLink>
            <NavLink to="/cadastro" className={tab}>
              Criar conta
            </NavLink>
          </nav>
          {children}
          <div className="mt-6 flex items-center gap-2 border-t border-line pt-5 text-[11px] text-[#818b7e]">
            <LockKeyhole size={15} /> Acesso seguro e permissões por usuário.
          </div>
        </div>
        <footer className="text-[10px] text-[#9aa291]">Agenda clara. Esporte em movimento.</footer>
      </section>
    </div>
  );
}
