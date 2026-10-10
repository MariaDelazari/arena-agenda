"use client";
import { Check } from "lucide-react";
import { dateLabel, timeRange } from "../lib/presentation";
export function ReservationSummary({
  selected,
  duration,
  date,
  gymName,
  title,
  notes,
  onTitle,
  onNotes,
}: {
  selected: number;
  duration: number;
  date: string;
  gymName: string;
  title: string;
  notes: string;
  onTitle: (value: string) => void;
  onNotes: (value: string) => void;
}) {
  return (
    <div className="confirmation-content">
      <div className="reservation-summary">
        <span className="summary-icon">
          <Check />
        </span>
        <div>
          <span className="eyebrow">SEU HORÁRIO</span>
          <h3>{timeRange(selected, selected + duration)}</h3>
          <p>
            {dateLabel(date, { weekday: "long" })} · {gymName}
          </p>
        </div>
      </div>
      <label>
        Atividade ou nome da reserva
        <input
          aria-label="Atividade da reserva"
          value={title}
          maxLength={120}
          minLength={2}
          onChange={(e) => {
            onTitle(e.target.value);
          }}
          placeholder="Ex.: treino de basquete"
          required
        />
      </label>
      <label>
        Observações <span className="optional">opcional</span>
        <textarea
          value={notes}
          maxLength={1000}
          rows={3}
          onChange={(e) => {
            onNotes(e.target.value);
          }}
          placeholder="Informações úteis para a organização"
        />
      </label>
      <p className="field-help">
        A reserva será confirmada após a validação final de disponibilidade.
      </p>
    </div>
  );
}
