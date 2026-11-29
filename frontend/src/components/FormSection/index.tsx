import type { ReactNode } from "react";

export function FormSection({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-4 border-b border-line-soft px-5 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <div>
        <h2>{title}</h2>
        <p className="mt-1 text-muted">{description}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  );
}
