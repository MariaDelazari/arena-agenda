import { useState } from "react";
import { PrimaryButton, SecondaryButton, TextButton } from "../../../components/buttons";
import { CheckboxInput } from "../../../components/inputs";
import { Modal } from "../../../components/Modal";
import { timeRange, weekdays } from "../../../utils/format";
import { SEMANA } from "../shared/interface";
import type { Jornada } from "./useJornadaSemanal";

const WEEKDAYS_ONLY = [1, 2, 3, 4, 5];

interface CopiarHorariosModalProps {
  jornada: Jornada;
  onClose: () => void;
  onConfirm: (origin: number, targets: number[]) => void;
}

const summary = (jornada: Jornada, day: number) =>
  jornada[day].length ? jornada[day].map((period) => timeRange(period.opens, period.closes)).join(", ") : "Fechado";

export function CopiarHorariosModal({ jornada, onClose, onConfirm }: CopiarHorariosModalProps) {
  const openDays = SEMANA.filter((day) => jornada[day].length > 0);
  const [origin, setOrigin] = useState(openDays[0]);
  const [targets, setTargets] = useState<number[]>([]);
  const others = SEMANA.filter((day) => day !== origin);

  const toggle = (day: number, checked: boolean) => setTargets((current) => (checked ? [...current, day] : current.filter((item) => item !== day)));

  return (
    <Modal title="Copiar horários" description="Repete os períodos de um dia nos dias escolhidos." onClose={onClose}>
      <div className="flex flex-col gap-4">
        <label>
          Copiar de
          <select
            value={origin}
            onChange={(event) => {
              setOrigin(Number(event.target.value));
              setTargets([]);
            }}
          >
            {openDays.map((day) => (
              <option key={day} value={day}>
                {weekdays[day]} ({summary(jornada, day)})
              </option>
            ))}
          </select>
        </label>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="font-medium">Para os dias</span>
            <div className="flex gap-3">
              <TextButton onClick={() => setTargets(WEEKDAYS_ONLY.filter((day) => day !== origin))}>Dias úteis</TextButton>
              <TextButton onClick={() => setTargets(others)}>Todos</TextButton>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {others.map((day) => (
              <CheckboxInput
                key={day}
                checked={targets.includes(day)}
                onChange={(event) => toggle(day, event.target.checked)}
                label={
                  <span>
                    {weekdays[day]} <span className="text-muted">— {summary(jornada, day)}</span>
                  </span>
                }
              />
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-line-soft pt-4">
          <SecondaryButton onClick={onClose}>Cancelar</SecondaryButton>
          <PrimaryButton disabled={!targets.length} onClick={() => onConfirm(origin, targets)}>
            Copiar
          </PrimaryButton>
        </div>
      </div>
    </Modal>
  );
}
