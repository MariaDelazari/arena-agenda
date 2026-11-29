import { Filter, X } from "lucide-react";
import type { ReactNode } from "react";
import { SecondaryButton } from "../buttons";

interface FilterPanelProps {
  hint: string;
  canClear: boolean;
  onClear: () => void;
  children: ReactNode;
}

export function FilterPanel({ hint, canClear, onClear, children }: FilterPanelProps) {
  return (
    <section className="mb-4 rounded-card bg-white shadow-card">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-5 py-3">
        <h2 className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Filter size={16} />
          </span>
          Filtros
        </h2>
        <span className="text-muted">{hint}</span>
      </header>
      <div className="flex flex-wrap items-end gap-3 px-5 py-4">{children}</div>
      <footer className="flex justify-end border-t border-line-soft px-5 py-3">
        <SecondaryButton small disabled={!canClear} onClick={onClear}>
          <X size={14} />
          Limpar filtros
        </SecondaryButton>
      </footer>
    </section>
  );
}
