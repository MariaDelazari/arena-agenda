import { CalendarCheck, CalendarClock, ClipboardList, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { TextButton } from "../../../components/buttons";
import { FormPage } from "../../../components/FormPage";
import { FormSection } from "../../../components/FormSection";
import { SwitchInput, TextAreaInput, TextInput } from "../../../components/inputs";
import type { Gym, Reservation } from "../../../types";
import { durationLabel, formatDate, formatWeekday, plural, timeRange } from "../../../utils/format";
import { isValidDate, today } from "../../../utils/time";
import { ClientSelect } from "./clientes/ClientSelect";
import { NovoClienteModal } from "./clientes/NovoClienteModal";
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

export function BookingFlow({ title, subtitle, gyms, initial, editing, onDone, onBack }: BookingFlowProps) {
  const flow = useBookingFlow({ gyms, initial, editing, onDone });
  const { gym, date, duration, start, outsideHours, client, hours, freeCount, startOptions, nextFreeDay, loading, canConfirm, form } = flow;
  const { register, formState } = form;
  const [creatingClient, setCreatingClient] = useState(false);

  const availabilityHint = !isValidDate(date)
    ? "Informe uma data válida."
    : loading
      ? "Consultando horários…"
      : outsideHours
        ? "Fora do horário: escolha qualquer início. Outras reservas e bloqueios continuam impedindo."
        : !hours.length
          ? "O ginásio não funciona nesta data."
          : freeCount
            ? `${plural(freeCount, "horário livre", "horários livres")} nesta data.`
            : "Nenhum horário livre nesta data.";

  return (
    <>
      <FormPage
        icon={ClipboardList}
        title={title}
        subtitle={subtitle}
        formId="reserva-form"
        submitLabel={editing ? "Salvar remarcação" : "Confirmar agendamento"}
        busy={formState.isSubmitting}
        canSubmit={canConfirm}
        onCancel={onBack}
        onSubmit={flow.onSubmit}
      >
        <FormSection title="Agendamento" description="Para quem é a reserva e em qual data.">
          <div className={`grid gap-4 ${flow.canChooseClient ? "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" : "sm:max-w-60"}`}>
            {flow.canChooseClient && (
              <ClientSelect value={client} onChange={flow.setClient} onCreate={flow.canCreateClient ? () => setCreatingClient(true) : undefined} />
            )}
            <label className="self-start">
              Data
              <input type="date" min={today()} value={date} onChange={(event) => flow.handleDateChange(event.target.value)} />
            </label>
          </div>
          {flow.canBookOutsideHours && (
            <>
              <SwitchInput
                label="Agendar fora do horário de funcionamento"
                description="Permite usar horários fora do expediente do ginásio ou em datas fechadas. Outras reservas e bloqueios continuam impedindo."
                checked={outsideHours}
                onChange={(event) => flow.handleOutsideHoursChange(event.target.checked)}
              />
              {outsideHours && (
                <p className="flex items-center gap-2 rounded-lg border border-warning/25 bg-warning-soft px-3 py-2 text-warning">
                  <TriangleAlert size={16} className="shrink-0" />
                  Este agendamento ficará marcado como fora do horário.
                </p>
              )}
            </>
          )}
        </FormSection>

        <FormSection title="Ginásio e horário" description="Os horários oferecidos já respeitam o funcionamento, os bloqueios e as outras reservas do ginásio.">
          <div className="grid gap-4 rounded-card border border-line-soft bg-page/50 p-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.4fr)]">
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
              Duração
              <select value={duration} onChange={(event) => flow.handleDurationChange(Number(event.target.value))}>
                {gym.durations.map((value) => (
                  <option key={value} value={value}>
                    {durationLabel(value)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Início
              <select
                value={start ?? ""}
                disabled={loading || !startOptions.length}
                onChange={(event) => flow.setStart(event.target.value === "" ? null : Number(event.target.value))}
              >
                <option value="">{startOptions.length ? "Selecione o horário" : "Sem horários"}</option>
                {startOptions.map((minute) => (
                  <option key={minute} value={minute}>
                    {timeRange(minute, minute + duration)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-muted">
            <span className="flex items-center gap-2">
              <CalendarClock size={16} />
              {availabilityHint}
            </span>
            {!outsideHours && !loading && !freeCount && nextFreeDay && (
              <TextButton onClick={() => flow.handleDateChange(nextFreeDay.date)}>
                Próximo dia com vaga: {formatWeekday(nextFreeDay.date, "short")}, {formatDate(nextFreeDay.date)}
              </TextButton>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 rounded-lg bg-primary-soft px-4 py-3">
            <CalendarCheck size={18} className="text-primary" />
            <div>
              <span className="block text-xs text-muted">Horário</span>
              <strong className="first-letter:uppercase">
                {start !== null && isValidDate(date) ? `${formatWeekday(date, "short")}, ${formatDate(date)} · ${timeRange(start, start + duration)}` : "Escolha o início"}
              </strong>
            </div>
            <div>
              <span className="block text-xs text-muted">Ginásio</span>
              <strong>{gym.name}</strong>
            </div>
            <div>
              <span className="block text-xs text-muted">Cancelamento</span>
              <strong>até {durationLabel(gym.cancelLeadMinutes)} antes</strong>
            </div>
          </div>
        </FormSection>

        <FormSection title="Detalhes" description="Ajuda a administração a identificar o uso do ginásio.">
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
          <TextAreaInput label="Observação" optional rows={3} maxLength={1000} placeholder="Recados para a administração do ginásio" {...register("notes")} />
        </FormSection>
      </FormPage>
      {creatingClient && (
        <NovoClienteModal
          onClose={() => setCreatingClient(false)}
          onCreated={(created) => {
            flow.setClient(created);
            setCreatingClient(false);
          }}
        />
      )}
    </>
  );
}
