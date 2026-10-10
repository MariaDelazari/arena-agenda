"use client";
import { useState, type FormEvent } from "react";
import { formatTime, localDate } from "../domain/time";
import { api, messageOf } from "../lib/api";
import type { Entry, Gym } from "../lib/types";
import { TimeSelect } from "./ScheduleSettings";
import { Alert } from "./ui";
export function BlockForm({
  entry,
  gyms,
  onSaved,
  onClose,
}: {
  entry?: Entry;
  gyms: Gym[];
  onSaved: () => void;
  onClose: () => void;
}) {
  const [gymId, setGymId] = useState(
    entry?.gymId ?? gyms.find((g) => g.active)?.id ?? "",
  );
  const [date, setDate] = useState(
    () =>
      entry?.date ??
      localDate(
        Date.now(),
        gyms.find((g) => g.id === gymId)?.timezone ?? "America/Sao_Paulo",
      ),
  );
  const [starts, setStarts] = useState(entry?.starts ?? 480);
  const [ends, setEnds] = useState(entry?.ends ?? 540);
  const [title, setTitle] = useState(entry?.title ?? "");
  const [notes, setNotes] = useState(entry?.notes ?? "");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [key, setKey] = useState(() => crypto.randomUUID());
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      await api(entry ? `blocks/${entry.id}` : "blocks", {
        method: entry ? "PATCH" : "POST",
        body: {
          gymId,
          date,
          start: formatTime(starts),
          end: formatTime(ends),
          title,
          notes,
          ...(entry ? { version: entry.version } : { requestKey: key }),
        },
      });
      onSaved();
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save}>
      <label>
        Ginásio
        <select
          value={gymId}
          onChange={(e) => {
            setGymId(e.target.value);
            setKey(crypto.randomUUID());
          }}
          required
        >
          <option value="" disabled>
            Selecione
          </option>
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
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setKey(crypto.randomUUID());
          }}
          required
        />
      </label>
      <div className="form-grid">
        <label>
          Início
          <TimeSelect
            value={starts}
            onChange={(value) => {
              setStarts(value);
              setKey(crypto.randomUUID());
            }}
            label="Início do bloqueio"
          />
        </label>
        <label>
          Término
          <TimeSelect
            value={ends}
            onChange={(value) => {
              setEnds(value);
              setKey(crypto.randomUUID());
            }}
            end
            label="Término do bloqueio"
          />
        </label>
      </div>
      <label>
        Motivo ou evento
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setKey(crypto.randomUUID());
          }}
          minLength={2}
          maxLength={120}
          required
          placeholder="Ex.: manutenção do piso"
        />
      </label>
      <label>
        Observações <span className="optional">opcional</span>
        <textarea
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setKey(crypto.randomUUID());
          }}
          maxLength={1000}
          rows={3}
        />
      </label>
      <Alert message={error} />
      <div className="form-actions">
        <button
          type="button"
          className="button secondary"
          onClick={onClose}
          disabled={busy}
        >
          Voltar
        </button>
        <button className="button primary" disabled={busy || !gymId}>
          {busy ? "Salvando…" : "Salvar bloqueio"}
        </button>
      </div>
    </form>
  );
}
