"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, RefreshCw } from "lucide-react";
import { formatTime, localDate, isValidDate } from "../domain/time";
import { api, messageOf } from "../lib/api";
import { useResource } from "../lib/hooks";
import { dateLabel, dateStrip, durationLabel } from "../lib/presentation";
import type { Availability, Entry, Gym } from "../lib/types";
import { Alert, Empty, Loading } from "./ui";
import { ReservationSummary } from "./ReservationSummary";
import { GymPreview } from "./GymPreview";

export function BookingFlow({
  gyms,
  initialGymId,
  editing,
  onDone,
  onBack,
}: {
  gyms: Gym[];
  initialGymId?: string;
  editing?: Entry;
  onDone: (entry: Entry) => void;
  onBack: () => void;
}) {
  const [gymId, setGymId] = useState(
    editing?.gymId ?? initialGymId ?? gyms[0]?.id ?? "",
  );
  const gym = gyms.find((g) => g.id === gymId);
  const [date, setDate] = useState(
    () =>
      editing?.date ??
      localDate(Date.now(), gym?.timezone ?? "America/Sao_Paulo"),
  );
  const [duration, setDuration] = useState(
    editing ? editing.ends - editing.starts : (gym?.durations[0] ?? 60),
  );
  const [selected, setSelected] = useState<number | null>(
    editing?.starts ?? null,
  );
  const [summary, setSummary] = useState(false);
  const [title, setTitle] = useState(editing?.title ?? "");
  const [notes, setNotes] = useState(editing?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());
  const availability = useResource<Availability>(
    gym && isValidDate(date)
      ? `gyms/${gymId}/availability?date=${date}&duration=${duration}${editing ? `&excludeId=${editing.id}` : ""}`
      : null,
  );
  const chosen = availability.data?.slots.find((s) => s.minute === selected);
  const min = availability.data?.hours.length
    ? Math.min(...availability.data.hours.map((w) => w.opens))
    : 0;
  const max = availability.data?.hours.length
    ? Math.max(...availability.data.hours.map((w) => w.closes))
    : 0;
  function resetChoice() {
    setSelected(null);
    setSummary(false);
    setError(undefined);
    setRequestKey(crypto.randomUUID());
  }
  async function confirm() {
    if (selected === null || !gym) return;
    setBusy(true);
    setError(undefined);
    try {
      const data = {
        gymId,
        date,
        start: formatTime(selected),
        duration,
        title,
        notes,
      };
      const entry = await api<Entry>(
        editing ? `bookings/${editing.id}` : "bookings",
        {
          method: editing ? "PATCH" : "POST",
          body: editing
            ? { ...data, version: editing.version }
            : { ...data, requestKey },
        },
      );
      availability.refresh();
      onDone(entry);
    } catch (error) {
      setError(messageOf(error));
      availability.refresh();
      setSummary(false);
    } finally {
      setBusy(false);
    }
  }
  if (!gym)
    return (
      <Empty
        title="Nenhum ginásio disponível"
        description="Os ginásios ativos aparecem aqui depois de cadastrados pela administração."
      />
    );
  return (
    <div className="booking-layout">
      <section className="panel booking-main">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">
              {editing ? "REMARCAR RESERVA" : "NOVA RESERVA"}
            </span>
            <h2>
              {summary ? "Tudo certo para confirmar?" : "Encontre seu horário."}
            </h2>
          </div>
          <button className="button subtle" onClick={onBack}>
            <ArrowLeft size={16} />
            Voltar
          </button>
        </div>
        <ol className="stepper">
          <li className="done">
            <span>1</span>Espaço
          </li>
          <li className={summary ? "done" : "current"}>
            <span>2</span>Horário
          </li>
          <li className={summary ? "current" : ""}>
            <span>3</span>Confirmação
          </li>
        </ol>
        <div className="booking-controls">
          <label>
            Ginásio
            <select
              value={gymId}
              disabled={summary}
              onChange={(e) => {
                setGymId(e.target.value);
                setDuration(
                  gyms.find((g) => g.id === e.target.value)!.durations[0],
                );
                resetChoice();
              }}
            >
              {gyms
                .filter((g) => g.active)
                .map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Data
            <input
              aria-label="Data da reserva"
              type="date"
              value={date}
              disabled={summary}
              onChange={(e) => {
                setDate(e.target.value);
                resetChoice();
              }}
              required
            />
          </label>
          <label>
            Duração
            <select
              aria-label="Duração da reserva"
              value={duration}
              disabled={summary}
              onChange={(e) => {
                setDuration(Number(e.target.value));
                resetChoice();
              }}
            >
              {gym.durations.map((d) => (
                <option key={d} value={d}>
                  {durationLabel(d)}
                </option>
              ))}
            </select>
          </label>
        </div>
        {summary ? (
          <ReservationSummary
            selected={selected!}
            duration={duration}
            date={date}
            gymName={gym.name}
            title={title}
            notes={notes}
            onTitle={(value) => {
              setTitle(value);
              setRequestKey(crypto.randomUUID());
            }}
            onNotes={(value) => {
              setNotes(value);
              setRequestKey(crypto.randomUUID());
            }}
          />
        ) : (
          <>
            <div className="date-strip" aria-label="Próximos dias">
              {dateStrip(date).map((d) => (
                <button
                  key={d}
                  className={date === d ? "selected" : ""}
                  onClick={() => {
                    setDate(d);
                    resetChoice();
                  }}
                >
                  <span>
                    {dateLabel(d, {
                      weekday: "short",
                      day: undefined,
                      month: undefined,
                    }).replace(".", "")}
                  </span>
                  <strong>{d.slice(8)}</strong>
                  <small>
                    {dateLabel(d, { month: "short", day: undefined })}
                  </small>
                </button>
              ))}
            </div>
            <div className="slot-heading">
              <h3>Horários de início</h3>
              <button
                className="icon-button"
                aria-label="Atualizar disponibilidade"
                onClick={availability.refresh}
              >
                <RefreshCw size={17} />
              </button>
            </div>
            <div className="legend">
              <span>
                <i className="available" />
                Disponível
              </span>
              <span>
                <i className="occupied" />
                Ocupado
              </span>
              <span>
                <i className="blocked" />
                Bloqueado
              </span>
              <span>
                <i className="unavailable" />
                Indisponível
              </span>
            </div>
            {!isValidDate(date) ? (
              <Empty
                title="Selecione uma data"
                description="Escolha uma data válida para consultar os horários."
              />
            ) : availability.loading ? (
              <Loading text="Consultando disponibilidade real…" />
            ) : availability.error ? (
              <Alert message={availability.error} />
            ) : !availability.data?.hours.length ? (
              <Empty
                title="Sem funcionamento nesta data"
                description="Escolha outro dia ou consulte a administração."
              />
            ) : (
              <div className="slot-grid">
                {availability.data.slots
                  .filter((s) => s.minute >= min && s.minute < max)
                  .map((slot) => (
                    <button
                      key={slot.minute}
                      className={`slot ${slot.state} ${selected === slot.minute ? "selected" : ""}`}
                      disabled={slot.state !== "available"}
                      title={slot.reason}
                      aria-label={`${formatTime(slot.minute)} — ${slot.reason}`}
                      aria-pressed={selected === slot.minute}
                      onClick={() => setSelected(slot.minute)}
                    >
                      {formatTime(slot.minute)}
                      {selected === slot.minute && <Check size={14} />}
                    </button>
                  ))}
              </div>
            )}
            <p className="field-help">
              <Clock3 size={14} /> Todos os horários seguem intervalos de 30
              minutos.
            </p>
          </>
        )}
        <Alert message={error} />
        <div className="booking-footer">
          {summary ? (
            <>
              <button
                className="button secondary"
                disabled={busy}
                onClick={() => setSummary(false)}
              >
                Ajustar horário
              </button>
              <button
                className="button primary"
                disabled={busy || title.trim().length < 2}
                onClick={confirm}
              >
                {busy
                  ? "Confirmando…"
                  : editing
                    ? "Salvar remarcação"
                    : "Confirmar reserva"}
                <Check size={17} />
              </button>
            </>
          ) : (
            <>
              <span>
                {selected === null
                  ? "Selecione um horário disponível"
                  : `${formatTime(selected)} · ${durationLabel(duration)}`}
              </span>
              <button
                className="button primary"
                disabled={
                  selected === null ||
                  chosen?.state !== "available" ||
                  availability.loading
                }
                onClick={() => setSummary(true)}
              >
                Continuar
                <ArrowRight size={17} />
              </button>
            </>
          )}
        </div>
      </section>
      <GymPreview gym={gym} />
    </div>
  );
}
