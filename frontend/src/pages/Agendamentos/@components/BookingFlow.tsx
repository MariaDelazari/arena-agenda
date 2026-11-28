import { CalendarCheck, Clock, MapPin, TriangleAlert } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { ChoiceChip, SwitchInput, TextAreaInput, TextInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { Panel, PanelBody, PanelHeading } from "../../../components/Panel";
import type { Gym, Reservation } from "../../../types";
import { durationLabel, formatDate, formatWeekday, plural, timeRange } from "../../../utils/format";
import { addDays, formatTime, isValidDate, today } from "../../../utils/time";
import { slotLegend, slotStyles } from "../shared/interface";
import { type BookingInitialValues, useBookingFlow } from "./useBookingFlow";

interface BookingFlowProps {
  gyms: Gym[];
  initial: BookingInitialValues;
  editing?: Reservation;
  onDone: (reservation: Reservation) => void;
  onBack: () => void;
}

const NEXT_DAYS = 8;

export function BookingFlow({ gyms, initial, editing, onDone, onBack }: BookingFlowProps) {
  const flow = useBookingFlow({ gyms, initial, editing, onDone });
  const { isAdmin, gym, date, duration, selected, outsideHours, hours, groups, freeCount, loading, canConfirm, form, onSubmit } = flow;
  const { register, formState } = form;
  const busy = formState.isSubmitting;
  const nextDays = Array.from({ length: NEXT_DAYS }, (_, index) => addDays(today(), index));

  return (
    <form onSubmit={onSubmit} noValidate className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-4">
        <Panel>
          <PanelHeading title="Ginásio e data" />
          <PanelBody>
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
            <fieldset>
              <legend className="mb-2 font-medium">Data</legend>
              <div className="flex flex-wrap items-center gap-2">
                {nextDays.map((day) => (
                  <ChoiceChip key={day} type="radio" name="data" checked={date === day} onChange={() => flow.handleDateChange(day)} className="gap-1.5 px-3">
                    <span className="font-normal capitalize opacity-80">{day === today() ? "Hoje" : formatWeekday(day, "short")}</span>
                    {formatDate(day).slice(0, 5)}
                  </ChoiceChip>
                ))}
                <input type="date" aria-label="Outra data" className="w-auto!" value={date} onChange={(event) => flow.handleDateChange(event.target.value)} />
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 font-medium">Duração</legend>
              <div className="flex flex-wrap gap-2">
                {gym.durations.map((value) => (
                  <ChoiceChip key={value} type="radio" name="duracao" checked={duration === value} onChange={() => flow.handleDurationChange(value)}>
                    {durationLabel(value)}
                  </ChoiceChip>
                ))}
              </div>
            </fieldset>
            {isAdmin && (
              <SwitchInput
                label="Reservar fora do horário de funcionamento"
                description="Libera horários fora do expediente do ginásio ou em datas fechadas. Outras reservas e bloqueios continuam impedindo."
                checked={outsideHours}
                onChange={(event) => flow.handleOutsideHoursChange(event.target.checked)}
              />
            )}
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeading title="Horário de início" action={!loading && hours.length > 0 && <span className="text-muted">{plural(freeCount, "horário livre", "horários livres")}</span>} />
          <PanelBody>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              {slotLegend.map((item) => (
                <li key={item.state} className="flex items-center gap-1.5">
                  <span className={`size-3 rounded-sm border ${slotStyles[item.state]}`} />
                  {item.label}
                </li>
              ))}
            </ul>
            {!isValidDate(date) ? (
              <Empty title="Informe uma data válida." />
            ) : loading ? (
              <Loading text="Carregando horários…" />
            ) : !hours.length ? (
              <Empty title="O ginásio não funciona nesta data." description={isAdmin ? "Escolha outra data ou reserve fora do horário de funcionamento." : "Escolha outra data."} />
            ) : !freeCount ? (
              <Empty
                title="Nenhum horário livre nesta data."
                description="Os horários já passaram, não atendem à antecedência mínima ou estão ocupados."
                action={<SecondaryButton onClick={() => flow.handleDateChange(addDays(date, 1))}>Ver próximo dia</SecondaryButton>}
              />
            ) : (
              groups.map((group) => (
                <div key={group.label}>
                  <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">{group.label}</h3>
                  <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 xl:grid-cols-8">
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
                          className={`h-9 rounded border font-medium disabled:opacity-100 ${isSelected ? "border-primary bg-primary text-white" : slotStyles[slot.state]}`}
                        >
                          {formatTime(slot.minute)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeading title="Detalhes" />
          <PanelBody>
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
            <TextAreaInput label="Observações" optional rows={3} maxLength={1000} {...register("notes")} />
          </PanelBody>
        </Panel>
      </div>

      <Panel className="lg:sticky lg:top-6">
        <PanelHeading title="Resumo" />
        <PanelBody>
          <div>
            <strong className="block text-base">{gym.name}</strong>
            <span className="flex items-start gap-1.5 text-muted">
              <MapPin size={14} className="mt-0.5 shrink-0" />
              {gym.address}
            </span>
          </div>
          <dl className="flex flex-col gap-3 rounded-md bg-page p-3">
            <div className="flex items-center gap-3">
              <CalendarCheck size={18} className="shrink-0 text-primary" />
              <div>
                <dt className="text-xs text-muted">Data</dt>
                <dd className="font-medium first-letter:uppercase">{isValidDate(date) ? `${formatWeekday(date)}, ${formatDate(date)}` : "—"}</dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock size={18} className="shrink-0 text-primary" />
              <div>
                <dt className="text-xs text-muted">Horário</dt>
                <dd className="font-medium">{selected !== null && canConfirm ? `${timeRange(selected, selected + duration)} (${durationLabel(duration)})` : "Escolha um horário"}</dd>
              </div>
            </div>
          </dl>
          {outsideHours && (
            <p className="flex items-start gap-2 rounded-md bg-warning-soft p-3 text-warning">
              <TriangleAlert size={16} className="mt-0.5 shrink-0" />
              Esta reserva ficará marcada como fora do horário de funcionamento.
            </p>
          )}
          <ul className="flex flex-col gap-1 text-xs text-muted">
            <li>Antecedência mínima: {durationLabel(gym.minLeadMinutes)}</li>
            <li>Cancelamento ou remarcação: até {durationLabel(gym.cancelLeadMinutes)} antes</li>
          </ul>
          <div className="flex flex-col gap-2">
            <PrimaryButton type="submit" full disabled={!canConfirm || busy}>
              {busy ? "Salvando…" : editing ? "Salvar remarcação" : "Confirmar reserva"}
            </PrimaryButton>
            <SecondaryButton full onClick={onBack}>
              Voltar
            </SecondaryButton>
          </div>
        </PanelBody>
      </Panel>
    </form>
  );
}
