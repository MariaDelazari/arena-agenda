import { useEffect, useState } from "react";
import { Loading } from "../../../components/Loading";
import { Modal } from "../../../components/Modal";
import { findReservationHistory } from "../../../services/reservationService";
import type { HistoryEvent, Reservation } from "../../../types";
import { formatDate, formatDateTime, timeRange } from "../../../utils/format";
import { historyActionLabel, statusLabels } from "../shared/interface";

export function ReservationDetailsModal({ reservation, onClose }: { reservation: Reservation; onClose: () => void }) {
  const [history, setHistory] = useState<HistoryEvent[]>();

  useEffect(() => {
    findReservationHistory(reservation.kind, reservation.id)
      .then(setHistory)
      .catch(() => setHistory([]));
  }, [reservation]);

  return (
    <Modal title={reservation.title} description={reservation.gymName} onClose={onClose}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="text-muted">Data</dt>
        <dd>{formatDate(reservation.date)}</dd>
        <dt className="text-muted">Horário</dt>
        <dd>{timeRange(reservation.starts, reservation.ends)}</dd>
        <dt className="text-muted">Responsável</dt>
        <dd>{reservation.userName}</dd>
        <dt className="text-muted">Situação</dt>
        <dd>{statusLabels[reservation.kind][reservation.status]}</dd>
        {reservation.notes && (
          <>
            <dt className="text-muted">Observações</dt>
            <dd className="whitespace-pre-wrap">{reservation.notes}</dd>
          </>
        )}
      </dl>
      <h3 className="mt-5 mb-2 font-semibold">Histórico</h3>
      {!history ? (
        <Loading />
      ) : (
        <ul className="divide-y divide-line-soft rounded border border-line">
          {history.map((event, index) => (
            <li key={index} className="flex justify-between gap-4 px-3 py-2">
              <span>
                {historyActionLabel[event.action] ?? event.action} por {event.actorName}
              </span>
              <span className="text-muted">{formatDateTime(event.createdAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
