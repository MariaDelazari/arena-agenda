"use client";
import { useState, type FormEvent } from "react";
import { api, messageOf } from "../lib/api";
import type { Gym } from "../lib/types";
import { Alert } from "./ui";
export function GymForm({
  gym,
  onSaved,
  onClose,
  onDelete,
}: {
  gym?: Gym;
  onSaved: () => void;
  onClose: () => void;
  onDelete?: () => void;
}) {
  const [name, setName] = useState(gym?.name ?? "");
  const [address, setAddress] = useState(gym?.address ?? "");
  const [description, setDescription] = useState(gym?.description ?? "");
  const [capacity, setCapacity] = useState(gym?.capacity?.toString() ?? "");
  const [sports, setSports] = useState(gym?.sports.join(", ") ?? "");
  const [resources, setResources] = useState(gym?.resources.join(", ") ?? "");
  const [timezone, setTimezone] = useState(
    gym?.timezone ?? "America/Sao_Paulo",
  );
  const [active, setActive] = useState(gym?.active ?? true);
  const [durations, setDurations] = useState(
    gym?.durations.join(", ") ?? "30, 60, 90, 120",
  );
  const [minLead, setMinLead] = useState(gym?.minLeadMinutes ?? 60);
  const [maxLead, setMaxLead] = useState(gym?.maxLeadDays ?? 60);
  const [cancelLead, setCancelLead] = useState(gym?.cancelLeadMinutes ?? 60);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const list = (text: string) =>
    text
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      await api(gym ? `gyms/${gym.id}` : "gyms", {
        method: gym ? "PATCH" : "POST",
        body: {
          name,
          address,
          description,
          capacity: capacity ? Number(capacity) : null,
          sports: list(sports),
          resources: list(resources),
          timezone,
          active,
          durations: list(durations).map(Number),
          minLeadMinutes: minLead,
          maxLeadDays: maxLead,
          cancelLeadMinutes: cancelLead,
          ...(gym ? { version: gym.version } : {}),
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
    <form onSubmit={save} className="gym-form">
      <div className="form-grid">
        <label>
          Nome do ginásio
          <input
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={120}
            required
          />
        </label>
        <label>
          Capacidade <span className="optional">opcional</span>
          <input
            type="number"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            min={1}
            max={100000}
          />
        </label>
        <label className="span-2">
          Endereço ou localização
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            minLength={3}
            maxLength={300}
            required
          />
        </label>
        <label className="span-2">
          Descrição <span className="optional">opcional</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={2000}
          />
        </label>
        <label>
          Modalidades <span className="optional">separadas por vírgulas</span>
          <input
            value={sports}
            onChange={(e) => setSports(e.target.value)}
            placeholder="Basquete, vôlei, futsal"
          />
        </label>
        <label>
          Recursos <span className="optional">opcional</span>
          <input
            value={resources}
            onChange={(e) => setResources(e.target.value)}
            placeholder="Vestiários, arquibancada"
          />
        </label>
      </div>
      <h3 className="form-section-title">Política de agendamento</h3>
      <div className="form-grid">
        <label>
          Fuso IANA
          <input
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            required
            list="timezones"
          />
          <datalist id="timezones">
            <option value="America/Sao_Paulo" />
            <option value="America/Manaus" />
            <option value="America/Rio_Branco" />
            <option value="America/Recife" />
            <option value="Europe/Lisbon" />
          </datalist>
        </label>
        <label>
          Durações permitidas, em minutos
          <input
            value={durations}
            onChange={(e) => setDurations(e.target.value)}
            required
          />
          <span className="field-help">
            Múltiplos de 30, de 30 a 480 minutos.
          </span>
        </label>
        <label>
          Antecedência mínima, em minutos
          <input
            type="number"
            value={minLead}
            onChange={(e) => setMinLead(Number(e.target.value))}
            min={0}
            max={43200}
            required
          />
        </label>
        <label>
          Antecedência máxima, em dias
          <input
            type="number"
            value={maxLead}
            onChange={(e) => setMaxLead(Number(e.target.value))}
            min={1}
            max={365}
            required
          />
        </label>
        <label>
          Antecedência para cancelar, em minutos
          <input
            type="number"
            value={cancelLead}
            onChange={(e) => setCancelLead(Number(e.target.value))}
            min={0}
            max={43200}
            required
          />
        </label>
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          Ginásio ativo
        </label>
      </div>
      <p className="field-help">
        Inativação, mudança de fuso e políticas incompatíveis serão impedidas se
        houver reservas futuras.
      </p>
      <Alert message={error} />
      <div className="form-actions">
        {onDelete && (
          <button
            type="button"
            className="text-button danger-text"
            onClick={onDelete}
          >
            Excluir ginásio
          </button>
        )}
        <button
          type="button"
          className="button secondary"
          onClick={onClose}
          disabled={busy}
        >
          Voltar
        </button>
        <button className="button primary" disabled={busy}>
          {busy ? "Salvando…" : "Salvar ginásio"}
        </button>
      </div>
    </form>
  );
}
