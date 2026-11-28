import { CalendarDays, Clock3 } from "lucide-react";
import { Chips } from "../../../components/Chips";
import { CourtMark } from "../../../components/CourtMark";
import { Location } from "../../../components/Location";
import type { Gym } from "../../../types";
import { durationLabel } from "../../../utils/format";

export function GymPreview({ gym }: { gym: Gym }) {
  const facts = [
    { icon: CalendarDays, text: `Até ${gym.maxLeadDays} dias de antecedência` },
    { icon: Clock3, text: `Reserva com ${durationLabel(gym.minLeadMinutes)} de antecedência` },
    { icon: Clock3, text: `Cancelar até ${durationLabel(gym.cancelLeadMinutes)} antes` },
  ];

  return (
    <aside className="max-lg:hidden">
      <div className="rounded-[14px] border border-line bg-white p-[18px]">
        <div className="mb-[18px] flex h-[135px] flex-col items-center justify-center gap-[13px] rounded-[9px] bg-forest text-[#a9c385]">
          <CourtMark size={61} className="rotate-[8deg]" />
          <span className="text-[7px] tracking-[2px] text-[#809963]">ESPAÇO ESPORTIVO</span>
        </div>
        <h3 className="mb-[7px] text-[17px]">{gym.name}</h3>
        <Location address={gym.address} />
        <Chips items={gym.sports} className="mt-4" />
        {gym.description && <p className="mt-[15px] text-xs leading-[1.7] text-sage">{gym.description}</p>}
        {gym.resources.length > 0 && <p className="mt-[15px] text-xs leading-[1.7] text-sage">Equipamentos: {gym.resources.join(", ")}.</p>}
        <div className="mt-5 flex flex-col gap-3 border-t border-[#edf0e5] pt-[18px]">
          {facts.map(({ icon: Icon, text }) => (
            <span key={text} className="flex items-start gap-2 text-xs text-[#67785b]">
              <Icon size={16} className="shrink-0 text-[#9eae8e]" />
              {text}
            </span>
          ))}
        </div>
      </div>
      <div className="flex gap-[9px] px-2 py-5 text-xs leading-[1.7] text-[#67785b]">
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e7efdd] text-[#8eaa6e]">✓</span>A
        disponibilidade é revalidada na confirmação, inclusive em reservas simultâneas.
      </div>
    </aside>
  );
}
