import { ArrowUpRight, Clock3, Pencil, Settings2, Trash2, Users } from "lucide-react";
import { Badge } from "../../../components/Badge";
import { IconButton, SecondaryButton } from "../../../components/buttons";
import { Chips } from "../../../components/Chips";
import { Location } from "../../../components/Location";
import type { Gym } from "../../../types";
import { durationLabel } from "../../../utils/format";

interface GymCardProps {
  gym: Gym;
  isAdmin: boolean;
  onBook: () => void;
  onEdit: () => void;
  onSchedule: () => void;
  onDelete: () => void;
}

export function GymCard({ gym, isAdmin, onBook, onEdit, onSchedule, onDelete }: GymCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[15px] border border-line bg-white">
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex items-start justify-between gap-3">
          <h3>{gym.name}</h3>
          <Badge tone={gym.active ? "success" : "muted"}>{gym.active ? "Ativo" : "Inativo"}</Badge>
        </div>
        <Location address={gym.address} />
        <p className="my-[15px] min-h-[37px] text-xs leading-[1.7] text-sage">
          {gym.description || "Sem descrição."}
        </p>
        <Chips items={gym.sports} className="mb-4" />
        <div className="mt-auto flex flex-wrap gap-3 border-t border-line-soft pt-[13px] text-[11px] text-[#67785b]">
          {gym.capacity && (
            <span className="flex items-center gap-[5px]">
              <Users size={16} />
              {gym.capacity} pessoas
            </span>
          )}
          <span className="flex items-center gap-[5px]">
            <Clock3 size={16} />
            {gym.durations.map(durationLabel).join(" / ")}
          </span>
        </div>
        <div className="mt-[18px] flex items-center gap-[5px]">
          <SecondaryButton small className="flex-1 !text-[11px]" disabled={!gym.active} onClick={onBook}>
            Ver disponibilidade
            <ArrowUpRight size={16} />
          </SecondaryButton>
          {isAdmin && (
            <>
              <IconButton title="Editar ginásio" aria-label={`Editar ${gym.name}`} onClick={onEdit}>
                <Pencil size={17} />
              </IconButton>
              <IconButton title="Configurar funcionamento" aria-label={`Funcionamento de ${gym.name}`} onClick={onSchedule}>
                <Settings2 size={17} />
              </IconButton>
              <IconButton title="Excluir ginásio" aria-label={`Excluir ${gym.name}`} onClick={onDelete}>
                <Trash2 size={16} />
              </IconButton>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
