import { SecondaryButton } from "../buttons";

interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, limit, total, onChange }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / limit));
  const first = total ? (page - 1) * limit + 1 : 0;
  const last = Math.min(page * limit, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-3 py-2.5 text-muted">
      <span>
        Mostrando {first}–{last} de {total}
      </span>
      <div className="flex items-center gap-2">
        <SecondaryButton small disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Anterior
        </SecondaryButton>
        <span>
          Página {page} de {pages}
        </span>
        <SecondaryButton small disabled={page >= pages} onClick={() => onChange(page + 1)}>
          Próxima
        </SecondaryButton>
      </div>
    </div>
  );
}
