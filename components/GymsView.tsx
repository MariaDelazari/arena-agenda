"use client";
import { useState } from "react";
import {
  ArrowUpRight,
  Clock3,
  Pencil,
  Plus,
  Settings2,
  Users,
} from "lucide-react";
import { useResource } from "../lib/hooks";
import { api, messageOf } from "../lib/api";
import { durationLabel } from "../lib/presentation";
import type { Gym, User } from "../lib/types";
import {
  Alert,
  CourtMark,
  Empty,
  Loading,
  Location,
  Modal,
  PageHeader,
  SearchBox,
} from "./ui";
import { GymForm } from "./GymForm";
export function GymsView({
  user,
  onBook,
  onHours,
  onNotice,
}: {
  user: User;
  onBook: (id: string) => void;
  onHours: (id: string) => void;
  onNotice: (message: string) => void;
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState("");
  const [editing, setEditing] = useState<Gym | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Gym>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const gyms = useResource<Gym[]>(
    `gyms?q=${encodeURIComponent(q)}&active=${active}`,
  );
  const admin = user.role === "ADMIN";
  async function remove() {
    if (!deleting) return;
    setBusy(true);
    setError(undefined);
    try {
      await api(`gyms/${deleting.id}`, {
        method: "DELETE",
        body: { version: deleting.version },
      });
      setDeleting(undefined);
      gyms.refresh();
      onNotice("Ginásio excluído.");
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeader
        eyebrow="ESPAÇOS ESPORTIVOS"
        title="O lugar do seu próximo jogo."
        description="Consulte os ginásios e encontre espaço para sua modalidade."
        action={
          admin && (
            <button className="button primary" onClick={() => setEditing(null)}>
              <Plus size={18} />
              Cadastrar ginásio
            </button>
          )
        }
      />
      <div className="toolbar">
        <SearchBox
          value={q}
          onChange={setQ}
          placeholder="Buscar por nome ou localização"
        />
        {admin && (
          <label className="inline-filter">
            Situação
            <select value={active} onChange={(e) => setActive(e.target.value)}>
              <option value="">Todas</option>
              <option value="true">Ativos</option>
              <option value="false">Inativos</option>
            </select>
          </label>
        )}
        <span className="result-count">{gyms.data?.length ?? 0} espaços</span>
      </div>
      <Alert message={gyms.error} />
      {gyms.loading ? (
        <Loading />
      ) : gyms.data?.length ? (
        <div className="gym-grid">
          {gyms.data.map((g) => (
            <article className="gym-card" key={g.id}>
              <div className="gym-card-top">
                <CourtMark />
                <span className={`badge ${g.active ? "success" : "muted"}`}>
                  {g.active ? "Ativo" : "Inativo"}
                </span>
                <span className="court-lines" aria-hidden="true" />
              </div>
              <div className="gym-card-content">
                <h3>{g.name}</h3>
                <Location address={g.address} />
                <p className="gym-description">
                  {g.description ||
                    "Consulte o funcionamento para planejar sua reserva."}
                </p>
                <div className="chips">
                  {g.sports.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                <div className="gym-facts">
                  {g.capacity && (
                    <span>
                      <Users size={16} />
                      {g.capacity} pessoas
                    </span>
                  )}
                  <span>
                    <Clock3 size={16} />
                    {g.durations.map(durationLabel).join(" / ")}
                  </span>
                </div>
                <div className="gym-card-footer">
                  <button
                    className="button secondary"
                    disabled={!g.active}
                    onClick={() => onBook(g.id)}
                  >
                    Ver disponibilidade
                    <ArrowUpRight size={16} />
                  </button>
                  {admin && (
                    <>
                      <button
                        className="icon-button"
                        title="Editar ginásio"
                        aria-label={`Editar ${g.name}`}
                        onClick={() => setEditing(g)}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        className="icon-button"
                        title="Configurar funcionamento"
                        aria-label={`Funcionamento de ${g.name}`}
                        onClick={() => onHours(g.id)}
                      >
                        <Settings2 size={17} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty
          title={
            q ? "Nenhum ginásio encontrado" : "Sua arena começa com um espaço."
          }
          description={
            q
              ? "Ajuste a pesquisa ou os filtros."
              : admin
                ? "Cadastre um ginásio e configure seu funcionamento para abrir a agenda."
                : "Os ginásios cadastrados pela administração aparecerão aqui."
          }
          action={
            admin &&
            !q && (
              <button
                className="button primary"
                onClick={() => setEditing(null)}
              >
                <Plus size={17} />
                Cadastrar primeiro ginásio
              </button>
            )
          }
        />
      )}
      {editing !== undefined && (
        <Modal
          title={editing ? "Editar ginásio" : "Novo ginásio"}
          description="Cada cadastro representa uma área de reserva exclusiva."
          onClose={() => setEditing(undefined)}
          wide
        >
          <GymForm
            gym={editing ?? undefined}
            onClose={() => setEditing(undefined)}
            onDelete={
              editing
                ? () => {
                    setDeleting(editing);
                    setEditing(undefined);
                  }
                : undefined
            }
            onSaved={() => {
              setEditing(undefined);
              gyms.refresh();
              onNotice("Ginásio salvo com sucesso.");
            }}
          />
        </Modal>
      )}
      {deleting && (
        <Modal
          title="Excluir este ginásio?"
          description="A exclusão será permitida somente se não houver nenhum histórico de reservas ou bloqueios."
          onClose={() => setDeleting(undefined)}
        >
          <p>
            <strong>{deleting.name}</strong>
          </p>
          <Alert message={error} />
          <div className="form-actions">
            <button
              className="button secondary"
              onClick={() => setDeleting(undefined)}
              disabled={busy}
            >
              Voltar
            </button>
            <button className="button danger" onClick={remove} disabled={busy}>
              {busy ? "Excluindo…" : "Excluir ginásio"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
