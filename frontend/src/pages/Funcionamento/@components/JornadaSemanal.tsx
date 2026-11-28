import { Copy, Plus, Save, Trash2, Undo2 } from "lucide-react";
import { useState } from "react";
import { IconButton, PrimaryButton, SecondaryButton, TextButton } from "../../../components/buttons";
import { SwitchInput, TimeSelect } from "../../../components/inputs";
import { Panel, PanelBody, PanelHeading } from "../../../components/Panel";
import type { Window } from "../../../types";
import { timeRange, weekdays } from "../../../utils/format";
import { SEMANA } from "../shared/interface";
import { CopiarHorariosModal } from "./CopiarHorariosModal";
import { durationOf, isInvalidPeriod, type JornadaSemanalState } from "./useJornadaSemanal";

const SCALE_START = 6 * 60;
const SCALE_END = 24 * 60;

const hoursLabel = (minutes: number) => `${Math.floor(minutes / 60)}h${minutes % 60 ? String(minutes % 60).padStart(2, "0") : ""}`;

const position = (minute: number) =>
  ((Math.min(Math.max(minute, SCALE_START), SCALE_END) - SCALE_START) / (SCALE_END - SCALE_START)) * 100;

function Timeline({ periods }: { periods: Window[] }) {
  return (
    <div>
      <div className="relative h-2.5 rounded-full bg-line-soft">
        {periods
          .filter((period) => period.closes > period.opens)
          .map((period) => (
            <span
              key={`${period.opens}-${period.closes}`}
              title={timeRange(period.opens, period.closes)}
              className="absolute inset-y-0 rounded-full bg-primary"
              style={{ left: `${position(period.opens)}%`, width: `${Math.max(position(period.closes) - position(period.opens), 1)}%` }}
            />
          ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted">
        <span>06h</span>
        <span>12h</span>
        <span>18h</span>
        <span>24h</span>
      </div>
    </div>
  );
}

interface JornadaSemanalProps {
  state: JornadaSemanalState;
  busy: boolean;
  onSave: () => void;
}

export function JornadaSemanal({ state, busy, onSave }: JornadaSemanalProps) {
  const { jornada, openDays, weeklyMinutes, changed, hasErrors } = state;
  const [copying, setCopying] = useState(false);

  return (
    <Panel>
      <PanelHeading
        title="Jornada semanal"
        action={
          <div className="flex flex-wrap items-center gap-2">
            {changed && (
              <SecondaryButton small disabled={busy} onClick={state.discard}>
                <Undo2 size={14} />
                Descartar
              </SecondaryButton>
            )}
            <PrimaryButton small disabled={!changed || hasErrors || busy} onClick={onSave}>
              <Save size={14} />
              {busy ? "Salvando…" : "Salvar horário"}
            </PrimaryButton>
          </div>
        }
      />
      <PanelBody>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-2xl text-muted">
            Horário em que o ginásio fica aberto para reservas. Use mais de um período no mesmo dia para incluir intervalos.
          </p>
          <div className="flex items-center gap-5">
            <SecondaryButton disabled={!openDays} onClick={() => setCopying(true)}>
              <Copy size={16} />
              Copiar horários
            </SecondaryButton>
            <div className="leading-tight">
              <span className="block text-xs text-muted">Dias abertos</span>
              <strong className="text-lg">{openDays}</strong>
            </div>
            <div className="leading-tight">
              <span className="block text-xs text-muted">Semana</span>
              <strong className="text-lg">{hoursLabel(weeklyMinutes)}</strong>
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {SEMANA.map((day) => {
            const periods = jornada[day];
            const open = periods.length > 0;
            return (
              <div key={day} className={`flex flex-col gap-3 rounded-card border p-4 ${open ? "border-primary/25 bg-white" : "border-line-soft bg-page"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="leading-tight">
                    <strong className="block">{weekdays[day]}</strong>
                    <span className="text-xs text-muted">{open ? hoursLabel(durationOf(periods)) : "Fechado"}</span>
                  </div>
                  <SwitchInput label={<span className="sr-only">Aberto na {weekdays[day]}</span>} checked={open} onChange={(event) => state.toggleDay(day, event.target.checked)} />
                </div>
                <Timeline periods={periods} />
                {open ? (
                  <>
                    <div className="flex flex-col gap-2">
                      {periods.map((period, index) => {
                        const invalid = isInvalidPeriod(periods, index);
                        return (
                          <div key={index} className={`flex items-center gap-2 ${invalid ? "[&_select]:border-danger" : ""}`}>
                            <TimeSelect
                              aria-label={`Abertura ${weekdays[day]}`}
                              value={period.opens}
                              onChange={(event) => state.changePeriod(day, index, { ...period, opens: Number(event.target.value) })}
                            />
                            <span className="text-muted">às</span>
                            <TimeSelect
                              end
                              aria-label={`Fechamento ${weekdays[day]}`}
                              value={period.closes}
                              onChange={(event) => state.changePeriod(day, index, { ...period, closes: Number(event.target.value) })}
                            />
                            <IconButton aria-label={`Remover período de ${weekdays[day]}`} onClick={() => state.removePeriod(day, index)}>
                              <Trash2 size={16} />
                            </IconButton>
                          </div>
                        );
                      })}
                    </div>
                    {periods.some((_, index) => isInvalidPeriod(periods, index)) && (
                      <span className="text-xs text-danger">Os períodos não podem se sobrepor e o fechamento deve ser depois da abertura.</span>
                    )}
                    <TextButton className="self-start" disabled={periods.length >= 5} onClick={() => state.addPeriod(day)}>
                      <Plus size={14} />
                      Adicionar período
                    </TextButton>
                  </>
                ) : (
                  <span className="text-muted">Não abre neste dia.</span>
                )}
              </div>
            );
          })}
        </div>
      </PanelBody>
      {copying && (
        <CopiarHorariosModal
          jornada={jornada}
          onClose={() => setCopying(false)}
          onConfirm={(origin, targets) => {
            state.copyDay(origin, targets);
            setCopying(false);
          }}
        />
      )}
    </Panel>
  );
}
