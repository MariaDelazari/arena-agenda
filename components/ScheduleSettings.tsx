"use client";
import { useState } from "react";
import { CalendarOff, Clock3, Plus, Trash2 } from "lucide-react";
import { formatTime, localDate } from "../domain/time";
import { api, messageOf } from "../lib/api";
import { useResource } from "../lib/hooks";
import { dateLabel, weekdays } from "../lib/presentation";
import type { Exception, Gym, Hours } from "../lib/types";
import { Alert, Empty, Loading, PageHeader } from "./ui";
type Config = { gym: Gym; hours: Hours[]; exceptions: Exception[] };
export function ScheduleSettings({
  initialGymId,
  onNotice,
}: {
  initialGymId?: string;
  onNotice: (message: string) => void;
}) {
  const gyms = useResource<Gym[]>("gyms");
  const [selected, setSelected] = useState(initialGymId ?? "");
  const id = selected || gyms.data?.[0]?.id;
  const config = useResource<Config>(id ? `gyms/${id}/hours` : null);
  return (
    <>
      <PageHeader
        eyebrow="ADMINISTRAÇÃO / FUNCIONAMENTO"
        title="Uma agenda com regras claras."
        description="Defina a semana, as pausas e as exceções de cada ginásio."
      />
      <div className="toolbar">
        <label className="inline-filter">
          Ginásio
          <select
            value={id ?? ""}
            onChange={(e) => setSelected(e.target.value)}
          >
            {gyms.data?.map((g) => (
              <option value={g.id} key={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Alert message={config.error || gyms.error} />
      {config.loading || gyms.loading ? (
        <Loading />
      ) : config.data ? (
        <ScheduleEditor
          key={`${config.data.gym.id}:${config.data.gym.version}`}
          config={config.data}
          onSaved={() => {
            config.refresh();
            gyms.refresh();
          }}
          onNotice={onNotice}
        />
      ) : (
        <Empty
          title="Cadastre um ginásio primeiro"
          description="Depois do cadastro, configure aqui os períodos de funcionamento."
        />
      )}
    </>
  );
}
const timeOptions = Array.from({ length: 49 }, (_, i) => i * 30);
function TimeSelect({
  value,
  onChange,
  end = false,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  end?: boolean;
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    >
      {timeOptions
        .filter((t) => (end ? t > 0 : t < 1440))
        .map((t) => (
          <option key={t} value={t}>
            {formatTime(t)}
          </option>
        ))}
    </select>
  );
}
function ScheduleEditor({
  config,
  onSaved,
  onNotice,
}: {
  config: Config;
  onSaved: () => void;
  onNotice: (message: string) => void;
}) {
  const [hours, setHours] = useState(config.hours);
  const [date, setDate] = useState(() =>
    localDate(Date.now(), config.gym.timezone),
  );
  const [closed, setClosed] = useState(true);
  const [opens, setOpens] = useState(480);
  const [closes, setCloses] = useState(1080);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [pendingDelete, setPendingDelete] = useState<string>();
  async function action(task: () => Promise<unknown>, message: string) {
    setBusy(true);
    setError(undefined);
    try {
      await task();
      onSaved();
      onNotice(message);
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  }
  function change(index: number, key: "opens" | "closes", value: number) {
    setHours(hours.map((h, i) => (i === index ? { ...h, [key]: value } : h)));
  }
  function selectException(e: Exception) {
    setDate(e.date);
    setClosed(e.closed);
    setOpens(e.windows[0]?.opens ?? 480);
    setCloses(e.windows[0]?.closes ?? 1080);
    setReason(e.reason);
  }
  return (
    <div className="settings-grid">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">SEMANA PADRÃO</span>
            <h2>
              <Clock3 size={20} />
              Horários de funcionamento
            </h2>
          </div>
        </div>
        <div className="hours-editor">
          {[1, 2, 3, 4, 5, 6, 0].map((day) => (
            <div className="hours-day" key={day}>
              <strong>{weekdays[day]}</strong>
              <div className="day-windows">
                {hours.map((h, index) =>
                  h.weekday === day ? (
                    <div className="hours-window" key={index}>
                      <TimeSelect
                        value={h.opens}
                        onChange={(v) => change(index, "opens", v)}
                        label={`Abertura ${weekdays[day]}`}
                      />
                      <span>até</span>
                      <TimeSelect
                        value={h.closes}
                        onChange={(v) => change(index, "closes", v)}
                        end
                        label={`Fechamento ${weekdays[day]}`}
                      />
                      <button
                        className="icon-button"
                        aria-label={`Remover período ${weekdays[day]}`}
                        onClick={() =>
                          setHours(hours.filter((_, i) => i !== index))
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ) : null,
                )}
                {!hours.some((h) => h.weekday === day) && (
                  <span className="closed-label">Fechado</span>
                )}
                <button
                  className="text-button"
                  disabled={hours.filter((h) => h.weekday === day).length >= 5}
                  onClick={() =>
                    setHours([
                      ...hours,
                      { weekday: day, opens: 480, closes: 1080 },
                    ])
                  }
                >
                  <Plus size={14} />
                  Período
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="panel-footer">
          <p className="field-help">
            Use vários períodos para incluir pausas. Reservas futuras serão
            preservadas.
          </p>
          <button
            className="button primary"
            disabled={busy}
            onClick={() =>
              action(
                () =>
                  api(`gyms/${config.gym.id}/hours`, {
                    method: "PUT",
                    body: { version: config.gym.version, hours },
                  }),
                "Funcionamento atualizado.",
              )
            }
          >
            {busy ? "Salvando…" : "Salvar semana"}
          </button>
        </div>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">FERIADOS E DATAS ESPECIAIS</span>
            <h2>
              <CalendarOff size={20} />
              Exceção de funcionamento
            </h2>
          </div>
        </div>
        <div className="panel-body">
          <label>
            Data
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={closed}
              onChange={(e) => setClosed(e.target.checked)}
            />
            Fechado neste dia
          </label>
          {!closed && (
            <div className="hours-window">
              <TimeSelect
                value={opens}
                onChange={setOpens}
                label="Abertura da exceção"
              />
              <span>até</span>
              <TimeSelect
                value={closes}
                onChange={setCloses}
                end
                label="Fechamento da exceção"
              />
            </div>
          )}
          <label>
            Motivo <span className="optional">opcional</span>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={300}
              placeholder="Ex.: feriado municipal"
            />
          </label>
          <p className="field-help">
            A exceção substitui a semana padrão nesta data. Se já existir, será
            atualizada.
          </p>
          <button
            className="button secondary full"
            disabled={busy || !date}
            onClick={() =>
              action(
                () =>
                  api(`gyms/${config.gym.id}/exceptions`, {
                    method: "PUT",
                    body: {
                      version: config.gym.version,
                      date,
                      closed,
                      windows: closed ? [] : [{ opens, closes }],
                      reason,
                    },
                  }),
                "Exceção salva.",
              )
            }
          >
            Salvar exceção
          </button>
          <div className="exception-list">
            {config.exceptions.map((e) => (
              <div className="exception-item" key={e.id}>
                <button
                  className="exception-info"
                  onClick={() => selectException(e)}
                >
                  <strong>{dateLabel(e.date)}</strong>
                  <span>
                    {e.closed
                      ? "Fechado"
                      : e.windows
                          .map(
                            (w) =>
                              `${formatTime(w.opens)}–${formatTime(w.closes)}`,
                          )
                          .join(", ")}
                  </span>
                  <small>{e.reason}</small>
                </button>
                {pendingDelete === e.id ? (
                  <button
                    className="text-button danger-text"
                    disabled={busy}
                    onClick={() =>
                      action(
                        () =>
                          api(`gyms/${config.gym.id}/exceptions/${e.id}`, {
                            method: "DELETE",
                            body: { version: config.gym.version },
                          }),
                        "Exceção removida.",
                      )
                    }
                  >
                    Confirmar exclusão
                  </button>
                ) : (
                  <button
                    className="icon-button"
                    aria-label={`Excluir exceção ${e.date}`}
                    onClick={() => setPendingDelete(e.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            {!config.exceptions.length && (
              <p className="field-help">Nenhuma exceção cadastrada.</p>
            )}
          </div>
        </div>
      </section>
      <div className="span-2">
        <Alert message={error} />
      </div>
    </div>
  );
}
export { TimeSelect };
