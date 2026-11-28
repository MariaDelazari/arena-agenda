import { PrimaryButton, SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { Loading } from "../../../components/Loading";
import { Panel, PanelBody, PanelFooter } from "../../../components/Panel";
import type { Gym, Reservation } from "../../../types";
import { durationLabel, timeRange } from "../../../utils/format";
import { formatTime, isValidDate } from "../../../utils/time";
import { slotLegend, slotStyles } from "../shared/interface";
import { GymPreview } from "./GymPreview";
import { ReservationSummary } from "./ReservationSummary";
import { type BookingInitialValues, useBookingFlow } from "./useBookingFlow";

interface BookingFlowProps {
  gyms: Gym[];
  initial: BookingInitialValues;
  editing?: Reservation;
  onDone: (reservation: Reservation) => void;
  onBack: () => void;
}

export function BookingFlow({ gyms, initial, editing, onDone, onBack }: BookingFlowProps) {
  const flow = useBookingFlow({ gyms, initial, editing, onDone });
  const { gym, date, duration, selected, summary, hours, slots, loading, canContinue, form, onSubmit } = flow;
  const busy = form.formState.isSubmitting;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
      <Panel>
        <form onSubmit={onSubmit} noValidate>
          <PanelBody>
            <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
              <label>
                Ginásio
                <select value={gym.id} disabled={summary} onChange={(event) => flow.handleGymChange(event.target.value)}>
                  {gyms.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Data
                <input type="date" value={date} disabled={summary} onChange={(event) => flow.handleDateChange(event.target.value)} />
              </label>
              <label>
                Duração
                <select value={duration} disabled={summary} onChange={(event) => flow.handleDurationChange(Number(event.target.value))}>
                  {gym.durations.map((value) => (
                    <option key={value} value={value}>
                      {durationLabel(value)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {summary ? (
              <ReservationSummary starts={selected!} duration={duration} date={date} gymName={gym.name} form={form} />
            ) : (
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h2>Horário de início</h2>
                  <ul className="flex flex-wrap gap-3 text-xs text-muted">
                    {slotLegend.map((item) => (
                      <li key={item.state} className="flex items-center gap-1.5">
                        <span className={`size-3 rounded-sm border ${slotStyles[item.state]}`} />
                        {item.label}
                      </li>
                    ))}
                  </ul>
                </div>
                {!isValidDate(date) ? (
                  <Empty title="Informe uma data válida." />
                ) : loading ? (
                  <Loading text="Carregando horários…" />
                ) : !hours.length ? (
                  <Empty title="O ginásio não funciona nesta data." description="Escolha outra data." />
                ) : (
                  <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 xl:grid-cols-8">
                    {slots.map((slot) => {
                      const isSelected = selected === slot.minute;
                      return (
                        <button
                          type="button"
                          key={slot.minute}
                          disabled={slot.state !== "available"}
                          title={slot.reason}
                          aria-pressed={isSelected}
                          onClick={() => flow.setSelected(slot.minute)}
                          className={`h-9 rounded border text-sm disabled:opacity-100 ${isSelected ? "border-primary bg-primary text-white" : slotStyles[slot.state]}`}
                        >
                          {formatTime(slot.minute)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </PanelBody>
          <PanelFooter>
            {summary ? (
              <>
                <SecondaryButton disabled={busy} onClick={() => flow.setSummary(false)}>
                  Alterar horário
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={busy}>
                  {busy ? "Salvando…" : editing ? "Salvar remarcação" : "Confirmar reserva"}
                </PrimaryButton>
              </>
            ) : (
              <>
                <SecondaryButton onClick={onBack}>Voltar</SecondaryButton>
                <div className="flex items-center gap-3">
                  {selected !== null && canContinue && <span className="text-muted">{timeRange(selected, selected + duration)}</span>}
                  <PrimaryButton disabled={!canContinue} onClick={() => flow.setSummary(true)}>
                    Continuar
                  </PrimaryButton>
                </div>
              </>
            )}
          </PanelFooter>
        </form>
      </Panel>
      <GymPreview gym={gym} />
    </div>
  );
}
