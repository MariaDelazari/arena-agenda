import { CalendarCheck, ClipboardList, Save, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { PrimaryButton, SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { SwitchInput, TextAreaInput, TextInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { Panel } from "../../../components/Panel";
import type { Gym, Reservation } from "../../../types";
import { durationLabel, formatDate, formatWeekday, plural, timeRange } from "../../../utils/format";
import { addDays, formatTime, isValidDate, today } from "../../../utils/time";
import { slotLegend, slotStyles } from "../shared/interface";
import { type BookingInitialValues, useBookingFlow } from "./useBookingFlow";

interface BookingFlowProps {
  title: string;
  subtitle: string;
  gyms: Gym[];
  initial: BookingInitialValues;
  editing?: Reservation;
  onDone: (reservation: Reservation) => void;
  onBack: () => void;
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-b border-line-soft px-5 py-5">
      <div>
        <h2>{title}</h2>
        {hint && <p className="mt-0.5 text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function dayStatus(open: boolean, free: number) {
  if (!open) return "Fechado";
  if (!free) return "Lotado";
  return plural(free, "livre", "livres");
}

export function BookingFlow({ title, subtitle, gyms, initial, editing, onDone, onBack }: BookingFlowProps) {
  const flow = useBookingFlow({ gyms, initial, editing, onDone });
  const { canBookOutsideHours, gym, date, duration, selected, outsideHours, days, hours, groups, freeCount, loading, canConfirm, form, onSubmit } = flow;
  const { register, formState } = form;
  const busy = formState.isSubmitting;

  const actions = (
    <>
      <SecondaryButton onClick={onBack}>Cancelar</SecondaryButton>
      <PrimaryButton type="submit" form="reserva-form" disabled={!canConfirm || busy}>
        <Save size={16} />
        {busy ? "Salvando…" : editing ? "Salvar remarcação" : "Confirmar reserva"}
      </PrimaryButton>
    </>
  );

  return (
    <>
      <PageHeader icon={ClipboardList} title={title} subtitle={subtitle} actions={actions} />
      <Panel>
        <form id="reserva-form" onSubmit={onSubmit} noValidate>
          <Section title="Ginásio e data">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
              <label>
                Ginásio
                <select value={gym.id} onChange={(event) => flow.handleGymChange(event.target.value)}>
                  {gyms.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Data
                <input type="date" min={today()} value={date} onChange={(event) => flow.handleDateChange(event.target.value)} />
              </label>
              <label>
                Duração
                <select value={duration} onChange={(event) => flow.handleDurationChange(Number(event.target.value))}>
                  {gym.durations.map((value) => (
                    <option key={value} value={value}>
                      {durationLabel(value)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {days.length > 0 && (
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                {days.map((day) => {
                  const active = day.date === date;
                  const blocked = !day.open || !day.free;
                  return (
                    <button
                      type="button"
                      key={day.date}
                      disabled={blocked && !active}
                      onClick={() => flow.handleDateChange(day.date)}
                      className={`flex min-w-20 shrink-0 flex-col items-center rounded-lg border px-3 py-2 leading-tight transition-colors disabled:opacity-50 ${
                        active ? "border-primary bg-primary text-white" : "border-line bg-white hover:border-primary"
                      }`}
                    >
                      <span className={`text-xs ${active ? "text-white/80" : "text-muted"}`}>
                        {day.date === today() ? "Hoje" : day.date === addDays(today(), 1) ? "Amanhã" : formatWeekday(day.date, "short")}
                      </span>
                      <strong className="text-base">{formatDate(day.date).slice(0, 5)}</strong>
                      <span className={`text-xs ${active ? "text-white/90" : blocked ? "text-muted" : "text-primary"}`}>{dayStatus(day.open, day.free)}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {canBookOutsideHours && (
              <>
                <SwitchInput
                  label="Reservar fora do horário de funcionamento"
                  description="Libera horários fora do expediente do ginásio ou em datas fechadas. Outras reservas e bloqueios continuam impedindo."
                  checked={outsideHours}
                  onChange={(event) => flow.handleOutsideHoursChange(event.target.checked)}
                />
                {outsideHours && (
                  <p className="flex items-center gap-2 rounded-lg border border-warning/25 bg-warning-soft px-3 py-2 text-warning">
                    <TriangleAlert size={16} className="shrink-0" />
                    Esta reserva ficará marcada como fora do horário de funcionamento.
                  </p>
                )}
              </>
            )}
          </Section>

          <Section title="Horário de início" hint="Os horários oferecidos já respeitam o funcionamento, os bloqueios e as outras reservas do ginásio.">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                {slotLegend.map((item) => (
                  <li key={item.state} className="flex items-center gap-1.5">
                    <span className={`size-3 rounded-sm border ${slotStyles[item.state]}`} />
                    {item.label}
                  </li>
                ))}
              </ul>
              {!loading && hours.length > 0 && <span className="text-muted">{plural(freeCount, "horário livre", "horários livres")}</span>}
            </div>
            {!isValidDate(date) ? (
              <Empty title="Informe uma data válida." />
            ) : loading ? (
              <Loading text="Carregando horários…" />
            ) : !hours.length ? (
              <Empty title="O ginásio não funciona nesta data." description={canBookOutsideHours ? "Escolha outra data ou reserve fora do horário de funcionamento." : "Escolha outra data."} />
            ) : !freeCount ? (
              <Empty title="Nenhum horário livre nesta data." description="Os horários já passaram, não atendem à antecedência mínima ou estão ocupados." />
            ) : (
              groups.map((group) => (
                <div key={group.label}>
                  <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">{group.label}</h3>
                  <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5 lg:grid-cols-6 2xl:grid-cols-8">
                    {group.slots.map((slot) => {
                      const isSelected = selected === slot.minute;
                      return (
                        <button
                          type="button"
                          key={slot.minute}
                          disabled={slot.state !== "available"}
                          title={slot.reason}
                          aria-pressed={isSelected}
                          onClick={() => flow.setSelected(slot.minute)}
                          className={`flex flex-col items-center rounded-lg border py-1.5 leading-tight disabled:opacity-100 ${isSelected ? "border-primary bg-primary text-white" : slotStyles[slot.state]}`}
                        >
                          <strong className="text-sm">{formatTime(slot.minute)}</strong>
                          <span className={`text-[11px] ${isSelected ? "text-white/80" : "opacity-70"}`}>até {formatTime(slot.minute + duration)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 rounded-lg bg-page px-4 py-3">
              <CalendarCheck size={18} className="text-primary" />
              <div>
                <span className="block text-xs text-muted">Horário</span>
                <strong>
                  {selected !== null && isValidDate(date)
                    ? `${formatWeekday(date, "short")}, ${formatDate(date)} · ${timeRange(selected, selected + duration)}`
                    : "Escolha um horário"}
                </strong>
              </div>
              <div>
                <span className="block text-xs text-muted">Duração</span>
                <strong>{durationLabel(duration)}</strong>
              </div>
              <div>
                <span className="block text-xs text-muted">Cancelamento</span>
                <strong>até {durationLabel(gym.cancelLeadMinutes)} antes</strong>
              </div>
            </div>
          </Section>

          <Section title="Detalhes">
            <TextInput
              label="Atividade"
              placeholder="Ex.: treino de basquete"
              error={formState.errors.title?.message}
              {...register("title", {
                required: "Informe a atividade.",
                minLength: { value: 2, message: "Use ao menos 2 caracteres." },
                maxLength: { value: 120, message: "Use até 120 caracteres." },
              })}
            />
            <TextAreaInput label="Observações" optional rows={3} maxLength={1000} placeholder="Recados para a administração do ginásio" {...register("notes")} />
          </Section>

          <div className="flex justify-end gap-2 px-5 py-4">{actions}</div>
        </form>
      </Panel>
    </>
  );
}
