import { CalendarDays, Clock3 } from "lucide-react";
import { durationLabel } from "../lib/presentation";
import type { Gym } from "../lib/types";
import { CourtMark, Location } from "./ui";
export function GymPreview({ gym }: { gym: Gym }) {
  return (
    <aside className="booking-aside">
      <div className="gym-preview">
        <div className="gym-preview-art">
          <CourtMark />
          <span>ESPAÇO ESPORTIVO</span>
        </div>
        <h3>{gym.name}</h3>
        <Location address={gym.address} />
        <div className="chips">
          {gym.sports.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        {gym.description && <p>{gym.description}</p>}
        <div className="preview-facts">
          <span>
            <CalendarDays size={16} />
            Até {gym.maxLeadDays} dias de antecedência
          </span>
          <span>
            <Clock3 size={16} />
            Reserva com {durationLabel(gym.minLeadMinutes)} de antecedência
          </span>
          <span>
            <Clock3 size={16} />
            Cancelar até {durationLabel(gym.cancelLeadMinutes)} antes
          </span>
        </div>
        <div className="timezone-note">
          Horários locais do ginásio
          <br />
          <strong>{gym.timezone}</strong>
        </div>
      </div>
      <div className="quiet-note">
        <span className="small-check">✓</span>A disponibilidade é revalidada na
        confirmação, inclusive em reservas simultâneas.
      </div>
    </aside>
  );
}
