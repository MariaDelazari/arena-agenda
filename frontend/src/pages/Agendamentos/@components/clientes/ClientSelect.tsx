import { Search, UserPlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TextButton } from "../../../../components/buttons";
import { clientService } from "../../../../services/peopleService";
import type { Client } from "../../../../types";
import { formatDocument } from "../../../../utils/document";

interface ClientSelectProps {
  value: Client | null;
  onChange: (client: Client | null) => void;
  onCreate?: () => void;
}

const SEARCH_DELAY_MS = 300;

export function ClientSelect({ value, onChange, onCreate }: ClientSelectProps) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<Client[]>([]);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      clientService
        .findAll({ search, active: true })
        .then((result) => setOptions(result.data))
        .catch(() => setOptions([]));
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [open, search]);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="font-medium">Cliente</span>
        {onCreate && (
          <TextButton onClick={onCreate}>
            <UserPlus size={14} />
            Novo cliente
          </TextButton>
        )}
      </div>
      <div ref={box} className="relative">
        {value ? (
          <div className="flex h-9 items-center justify-between gap-2 rounded-lg border border-line bg-white px-3">
            <span className="truncate">
              <strong className="font-medium">{value.person.tradeName || value.person.name}</strong>
              {value.team && <span className="text-muted"> · {value.team}</span>}
            </span>
            <button type="button" aria-label="Remover cliente" className="text-muted hover:text-ink" onClick={() => onChange(null)}>
              <X size={16} />
            </button>
          </div>
        ) : (
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input
              aria-label="Buscar cliente"
              className="pl-9!"
              placeholder="Buscar por nome, documento ou equipe"
              value={search}
              onFocus={() => setOpen(true)}
              onChange={(event) => {
                setSearch(event.target.value);
                setOpen(true);
              }}
            />
          </div>
        )}
        {open && !value && (
          <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-line bg-white py-1 shadow-xl">
            {options.length ? (
              options.map((client) => (
                <li key={client.id}>
                  <button
                    type="button"
                    className="flex w-full flex-col px-3 py-2 text-left hover:bg-primary-soft"
                    onClick={() => {
                      onChange(client);
                      setOpen(false);
                      setSearch("");
                    }}
                  >
                    <span className="font-medium">{client.person.tradeName || client.person.name}</span>
                    <span className="text-xs text-muted">
                      {[client.team, formatDocument(client.person.document), client.person.phone].filter(Boolean).join(" · ") || "Sem dados de contato"}
                    </span>
                  </button>
                </li>
              ))
            ) : (
              <li className="px-3 py-2 text-muted">Nenhum cliente encontrado.</li>
            )}
          </ul>
        )}
      </div>
      <span className="text-xs text-muted">Sem cliente, a reserva fica no seu nome.</span>
    </div>
  );
}
