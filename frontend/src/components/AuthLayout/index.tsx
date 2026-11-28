import type { ReactNode } from "react";

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthLayout({ title, children, footer }: AuthLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="bg-primary text-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center px-4 text-base font-semibold">Arena Fácil</div>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="rounded-md border border-line bg-white p-6">
            <h1 className="mb-1">{title}</h1>
            <p className="mb-5 text-muted">Agendamento de ginásios públicos de Perobal.</p>
            {children}
          </div>
          <p className="mt-4 text-center text-muted">{footer}</p>
        </div>
      </main>
    </div>
  );
}
