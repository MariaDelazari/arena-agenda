"use client";
import { useState } from "react";
import { CalendarDays, Clock3, Eye, Pencil, Plus, X } from "lucide-react";
import { api, messageOf } from "../lib/api";
import { useResource } from "../lib/hooks";
import { dateLabel, statusLabel, timeRange } from "../lib/presentation";
import type { Entry, Gym, User } from "../lib/types";
import { Alert, Empty, Loading, Modal, PageHeader, SearchBox } from "./ui";
import { BlockForm } from "./BlockForm";
export function EntriesView({
  user,
  blocks = false,
  onNew,
  onEdit,
  onNotice,
}: {
  user: User;
  blocks?: boolean;
  onNew: () => void;
  onEdit: (entry: Entry) => void;
  onNotice: (message: string) => void;
}) {
  const [q, setQ] = useState("");
  const [date, setDate] = useState("");
  const [gymId, setGymId] = useState("");
  const [status, setStatus] = useState("");
  const [mine, setMine] = useState(false);
  const [detail, setDetail] = useState<Entry>();
  const [cancel, setCancel] = useState<Entry>();
  const [blockEdit, setBlockEdit] = useState<Entry | null | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const base = blocks ? "blocks" : "bookings";
  const entries = useResource<Entry[]>(
    `${base}?q=${encodeURIComponent(q)}&date=${date}&gymId=${gymId}&status=${status}&mine=${mine}`,
  );
  const gyms = useResource<Gym[]>("gyms");
  const admin = user.role === "ADMIN";
  async function cancelEntry() {
    if (!cancel) return;
    setBusy(true);
    setError(undefined);
    try {
      await api(`${base}/${cancel.id}/cancel`, {
        method: "POST",
        body: { version: cancel.version },
      });
      entries.refresh();
      setCancel(undefined);
      onNotice(
        blocks
          ? "Bloqueio liberado."
          : "Reserva cancelada. O horário foi liberado.",
      );
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  }
  const [clock] = useState(() => Date.now());
  const editable = (e: Entry) =>
    e.status === "CONFIRMED" && e.startEpoch * 1000 > clock;
  return (
    <>
      <PageHeader
        eyebrow={
          blocks
            ? "ADMINISTRAÇÃO / DISPONIBILIDADE"
            : admin
              ? "ADMINISTRAÇÃO / AGENDAMENTOS"
              : "SEUS AGENDAMENTOS"
        }
        title={
          blocks
            ? "Espaço para manutenção e eventos."
            : "Cada partida, no seu horário."
        }
        description={
          blocks
            ? "Bloqueios reais impedem novas reservas no intervalo escolhido."
            : "Acompanhe, remarque ou cancele agendamentos e consulte seu histórico."
        }
        action={
          <button
            className="button primary"
            onClick={() => (blocks ? setBlockEdit(null) : onNew())}
          >
            <Plus size={17} />
            {blocks ? "Novo bloqueio" : "Nova reserva"}
          </button>
        }
      />
      <div className="toolbar wrap">
        <SearchBox
          value={q}
          onChange={setQ}
          placeholder="Buscar agendamentos"
        />
        <label className="inline-filter">
          Data
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label className="inline-filter">
          Ginásio
          <select value={gymId} onChange={(e) => setGymId(e.target.value)}>
            <option value="">Todos</option>
            {gyms.data?.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
        <label className="inline-filter">
          Situação
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todas</option>
            <option value="CONFIRMED">
              {blocks ? "Ativos" : "Confirmadas"}
            </option>
            <option value="CANCELLED">
              {blocks ? "Liberados" : "Canceladas"}
            </option>
            <option value="COMPLETED">Encerrados</option>
          </select>
        </label>
        {admin && !blocks && (
          <label className="checkbox-field compact">
            <input
              type="checkbox"
              checked={mine}
              onChange={(e) => setMine(e.target.checked)}
            />
            Somente minhas
          </label>
        )}
        {(q || date || gymId || status || mine) && (
          <button
            className="text-button"
            onClick={() => {
              setQ("");
              setDate("");
              setGymId("");
              setStatus("");
              setMine(false);
            }}
          >
            Limpar filtros
          </button>
        )}
      </div>
      <Alert message={entries.error} />
      {entries.loading ? (
        <Loading />
      ) : entries.data?.length ? (
        <div className="panel table-panel">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Atividade / espaço</th>
                  <th>Data e horário</th>
                  {admin && <th>Responsável</th>}
                  <th>Situação</th>
                  <th>
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.data.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <strong>{e.title}</strong>
                      <span className="table-secondary">{e.gymName}</span>
                    </td>
                    <td>
                      <span>
                        {dateLabel(e.date, { month: "short", year: "numeric" })}
                      </span>
                      <span className="table-secondary">
                        {timeRange(e.starts, e.ends)}
                      </span>
                    </td>
                    {admin && <td>{e.userName}</td>}
                    <td>
                      <span
                        className={`badge ${e.status === "CONFIRMED" ? "success" : e.status === "CANCELLED" ? "muted" : "blue"}`}
                      >
                        {blocks
                          ? e.status === "CONFIRMED"
                            ? "Ativo"
                            : e.status === "CANCELLED"
                              ? "Liberado"
                              : "Encerrado"
                          : statusLabel[e.status]}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-button"
                          title="Detalhes e histórico"
                          aria-label={`Detalhes de ${e.title}`}
                          onClick={() => setDetail(e)}
                        >
                          <Eye size={17} />
                        </button>
                        {editable(e) && (
                          <>
                            <button
                              className="icon-button"
                              title="Editar"
                              aria-label={`Editar ${e.title}`}
                              onClick={() =>
                                blocks ? setBlockEdit(e) : onEdit(e)
                              }
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              className="icon-button"
                              title={
                                blocks ? "Liberar bloqueio" : "Cancelar reserva"
                              }
                              aria-label={`Cancelar ${e.title}`}
                              onClick={() => {
                                setCancel(e);
                                setError(undefined);
                              }}
                            >
                              <X size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            {entries.data.length} {blocks ? "bloqueios" : "agendamentos"}{" "}
            encontrados · até 500 registros por consulta
          </div>
        </div>
      ) : (
        <Empty
          title={
            blocks
              ? "Nenhum bloqueio encontrado"
              : "A agenda está pronta para você."
          }
          description={
            blocks
              ? "Cadastre um bloqueio quando o ginásio precisar ficar indisponível."
              : "Faça sua primeira reserva ou ajuste os filtros para consultar outros registros."
          }
          action={
            <button
              className="button primary"
              onClick={() => (blocks ? setBlockEdit(null) : onNew())}
            >
              <Plus size={17} />
              {blocks ? "Cadastrar bloqueio" : "Reservar um horário"}
            </button>
          }
        />
      )}
      {detail && (
        <Modal
          title={detail.title}
          description={detail.gymName}
          onClose={() => setDetail(undefined)}
        >
          <EntryDetails entry={detail} base={base} />
        </Modal>
      )}
      {cancel && (
        <Modal
          title={blocks ? "Liberar este bloqueio?" : "Cancelar esta reserva?"}
          description="O registro e seu histórico serão preservados, e o horário será liberado após a confirmação."
          onClose={() => setCancel(undefined)}
        >
          <div className="cancel-summary">
            <strong>{cancel.title}</strong>
            <span>{cancel.gymName}</span>
            <span>
              {dateLabel(cancel.date)} · {timeRange(cancel.starts, cancel.ends)}
            </span>
          </div>
          <Alert message={error} />
          <div className="form-actions">
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => setCancel(undefined)}
            >
              Voltar
            </button>
            <button
              className="button danger"
              disabled={busy}
              onClick={cancelEntry}
            >
              {busy
                ? "Aguarde…"
                : blocks
                  ? "Liberar bloqueio"
                  : "Confirmar cancelamento"}
            </button>
          </div>
        </Modal>
      )}
      {blockEdit !== undefined && (
        <Modal
          title={blockEdit ? "Editar bloqueio" : "Novo bloqueio"}
          description="Um bloqueio não pode sobrepor reservas existentes. Cancele ou remarque essas reservas antes."
          onClose={() => setBlockEdit(undefined)}
        >
          <BlockForm
            entry={blockEdit ?? undefined}
            gyms={gyms.data ?? []}
            onClose={() => setBlockEdit(undefined)}
            onSaved={() => {
              setBlockEdit(undefined);
              entries.refresh();
              onNotice("Bloqueio salvo com sucesso.");
            }}
          />
        </Modal>
      )}
    </>
  );
}
function EntryDetails({ entry, base }: { entry: Entry; base: string }) {
  const history = useResource<
    {
      action: string;
      actor_name: string;
      created_at: number;
      details: string;
    }[]
  >(`${base}/${entry.id}/history`);
  const actions: Record<string, string> = {
    CREATED: "Criado",
    UPDATED: "Remarcado / editado",
    CANCELLED: "Cancelado",
  };
  return (
    <>
      <div className="detail-facts">
        <span>
          <CalendarDays size={18} />
          {dateLabel(entry.date, { weekday: "long", year: "numeric" })}
        </span>
        <span>
          <Clock3 size={18} />
          {timeRange(entry.starts, entry.ends)}
        </span>
        <span>Responsável: {entry.userName}</span>
        <span>Fuso: {entry.timezone}</span>
        <span>Situação: {statusLabel[entry.status]}</span>
      </div>
      {entry.notes && (
        <div className="detail-notes">
          <strong>Observações</strong>
          <p>{entry.notes}</p>
        </div>
      )}
      <h3 className="form-section-title">Histórico de alterações</h3>
      <Alert message={history.error} />
      {history.loading ? (
        <Loading />
      ) : (
        <ol className="history-list">
          {history.data?.map((h, i) => (
            <li key={i}>
              <span className="history-dot" />
              <div>
                <strong>{actions[h.action] ?? h.action}</strong>
                <p>{h.actor_name}</p>
                <time>{new Date(h.created_at).toLocaleString("pt-BR")}</time>
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="field-help">Identificador: {entry.id}</p>
    </>
  );
}
