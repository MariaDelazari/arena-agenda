import { ArrowLeft, ArrowRight, Check, Clock3, RefreshCw } from "lucide-react";
import { IconButton, PrimaryButton, SecondaryButton, SubtleButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { Loading } from "../../../components/Loading";
import type { Gym, Reservation } from "../../../types";
import { dateLabel, dateStrip, durationLabel } from "../../../utils/format";
import { formatTime, isValidDate } from "../../../utils/time";
import { legend, slotStyles } from "../shared/interface";
import { GymPreview } from "./GymPreview";
import { ReservationSummary } from "./ReservationSummary";
import { useBookingFlow } from "./useBookingFlow";

interface BookingFlowProps {
  gyms: Gym[];
  initialGymId?: string;
  editing?: Reservation;
  onDone: (reservation: Reservation) => void;
  onBack: () => void;
}

const STEPS = ["Espaço", "Horário", "Confirmação"];

export function BookingFlow({ gyms, initialGymId, editing, onDone, onBack }: BookingFlowProps) {
  const flow = useBookingFlow({ gyms, initialGymId, editing, onDone });
  const { gym, date, duration, selected, summary, hours, slots, loading, canContinue, form, onSubmit } = flow;
  const busy = form.formState.isSubmitting;
  const currentStep = summary ? 2 : 1;
  const control = "!px-[9px] text-[11px]";

  return (
    <div className="grid items-start gap-[18px] lg:grid-cols-[minmax(0,1fr)_245px] xl:gap-[23px] 2xl:grid-cols-[minmax(0,1fr)_320px]">
      <form onSubmit={onSubmit} noValidate className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-[#edf0e8] px-5 py-6 md:px-[26px]">
          <div>
            <span className="mb-[5px] block text-[11px] font-[650] tracking-[1.5px] text-[#65765b]">
              {editing ? "REMARCAR RESERVA" : "NOVA RESERVA"}
            </span>
            <h2 className="text-[22px] md:text-[23px]">{summary ? "Tudo certo para confirmar?" : "Encontre seu horário."}</h2>
          </div>
          <SubtleButton small onClick={onBack}>
            <ArrowLeft size={16} />
            Voltar
          </SubtleButton>
        </div>

        <ol className="mx-5 my-[23px] flex max-w-[440px] justify-between gap-2.5 md:mx-[27px] md:mt-[25px] md:mb-7">
          {STEPS.map((step, index) => {
            const state = index < currentStep ? "done" : index === currentStep ? "current" : "next";
            return (
              <li
                key={step}
                className={`flex items-center gap-2 text-[10px] ${state === "done" ? "text-[#74915b]" : state === "current" ? "font-semibold text-forest" : "text-[#abb29f]"}`}
              >
                <span
                  className={`flex size-[23px] items-center justify-center rounded-full text-[10px] ${state === "done" ? "bg-[#edf4df] text-[#6c8851]" : state === "current" ? "bg-forest text-white" : "bg-[#f0f3e9]"}`}
                >
                  {index + 1}
                </span>
                {step}
              </li>
            );
          })}
        </ol>

        <div className="grid grid-cols-2 gap-3 px-5 pb-[22px] md:px-[27px] xl:grid-cols-[1.4fr_1fr_0.9fr] xl:gap-[13px]">
          <label className="col-span-2 xl:col-span-1">
            Ginásio
            <select className={control} value={gym.id} disabled={summary} onChange={(event) => flow.handleGymChange(event.target.value)}>
              {gyms.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Data
            <input className={control} type="date" value={date} disabled={summary} onChange={(event) => flow.handleDateChange(event.target.value)} />
          </label>
          <label>
            Duração
            <select className={control} value={duration} disabled={summary} onChange={(event) => flow.handleDurationChange(Number(event.target.value))}>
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
          <>
            <div className="mx-5 mb-[23px] grid grid-cols-7 gap-[5px] md:mx-[27px] md:mb-[26px] md:gap-2">
              {dateStrip(date).map((day) => (
                <button
                  type="button"
                  key={day}
                  onClick={() => flow.handleDateChange(day)}
                  className={`flex flex-col items-center gap-[3px] rounded-[9px] border px-0.5 py-[9px] md:px-1 md:py-[11px] ${date === day ? "border-forest bg-forest text-[#d5e8c7]" : "border-[#e8eddf] bg-[#f8f9f5] text-[#65765a]"}`}
                >
                  <span className="text-[10px] uppercase md:text-[11px]">
                    {dateLabel(day, { weekday: "short", day: undefined, month: undefined }).replace(".", "")}
                  </span>
                  <strong className={`text-lg leading-[1.2] font-semibold md:text-[19px] ${date === day ? "text-white" : "text-[#58714b]"}`}>
                    {day.slice(8)}
                  </strong>
                  <small className="text-[10px] md:text-[11px]">{dateLabel(day, { month: "short", day: undefined })}</small>
                </button>
              ))}
            </div>
            <div className="mb-2 flex items-center justify-between px-5 md:px-[27px]">
              <h3 className="text-[13px]">Horários de início</h3>
              <IconButton aria-label="Atualizar disponibilidade" onClick={flow.loadAvailability}>
                <RefreshCw size={17} />
              </IconButton>
            </div>
            <div className="mx-5 mb-[18px] flex flex-wrap gap-2.5 text-[11px] text-[#627156] md:mx-[27px] md:gap-3.5">
              {legend.map((item) => (
                <span key={item.state} className="flex items-center gap-[5px]">
                  <i className={`size-[7px] rounded-[2px] border ${item.color}`} />
                  {item.label}
                </span>
              ))}
            </div>
            {!isValidDate(date) ? (
              <Empty bordered={false} title="Selecione uma data" description="Escolha uma data válida para consultar os horários." />
            ) : loading ? (
              <Loading text="Consultando disponibilidade real…" />
            ) : !hours.length ? (
              <Empty bordered={false} title="Sem funcionamento nesta data" description="Escolha outro dia ou consulte a administração." />
            ) : (
              <div className="grid grid-cols-4 gap-[9px] px-5 pb-[18px] sm:grid-cols-5 md:px-[27px] md:pb-4 xl:grid-cols-6 xl:gap-2.5 2xl:grid-cols-8">
                {slots.map((slot) => {
                  const isSelected = selected === slot.minute;
                  return (
                    <button
                      type="button"
                      key={slot.minute}
                      disabled={slot.state !== "available"}
                      title={slot.reason}
                      aria-label={`${formatTime(slot.minute)} — ${slot.reason}`}
                      aria-pressed={isSelected}
                      onClick={() => flow.setSelected(slot.minute)}
                      className={`flex min-h-[43px] items-center justify-center gap-[5px] rounded-lg border text-[11px] font-[550] transition ${isSelected ? "border-forest bg-forest text-white" : slotStyles[slot.state]}`}
                    >
                      {formatTime(slot.minute)}
                      {isSelected && <Check size={14} />}
                    </button>
                  );
                })}
              </div>
            )}
            <p className="mx-5 mb-6 flex items-center gap-1.5 text-xs text-sage md:mx-[27px]">
              <Clock3 size={14} /> Todos os horários seguem intervalos de 30 minutos.
            </p>
          </>
        )}

        <div className="flex items-center justify-between gap-2.5 border-t border-line bg-[#fcfdf9] p-5 md:gap-[15px] md:px-[27px]">
          {summary ? (
            <>
              <SecondaryButton small disabled={busy} onClick={() => flow.setSummary(false)}>
                Ajustar horário
              </SecondaryButton>
              <PrimaryButton small type="submit" disabled={busy}>
                {busy ? "Confirmando…" : editing ? "Salvar remarcação" : "Confirmar reserva"}
                <Check size={17} />
              </PrimaryButton>
            </>
          ) : (
            <>
              <span className="text-[11px] text-[#95a085]">
                {selected === null ? "Selecione um horário disponível" : `${formatTime(selected)} · ${durationLabel(duration)}`}
              </span>
              <PrimaryButton small disabled={!canContinue} onClick={() => flow.setSummary(true)}>
                Continuar
                <ArrowRight size={17} />
              </PrimaryButton>
            </>
          )}
        </div>
      </form>
      <GymPreview gym={gym} />
    </div>
  );
}
