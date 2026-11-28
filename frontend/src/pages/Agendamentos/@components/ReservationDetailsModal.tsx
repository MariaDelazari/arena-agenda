import { CalendarDays, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import { Loading } from "../../../components/Loading";
import { Modal } from "../../../components/Modal";
import { findReservationHistory } from "../../../services/reservationService";
import type { HistoryEvent, Reservation } from "../../../types";
import { dateLabel, timeRange } from "../../../utils/format";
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
      <div className="flex flex-col gap-3 text-xs text-[#66775a]">
        <span className="flex items-center gap-[9px]">
          <CalendarDays size={18} />
          {dateLabel(reservation.date, { weekday: "long", year: "numeric" })}
        </span>
        <span className="flex items-center gap-[9px]">
          <Clock3 size={18} />
          {timeRange(reservation.starts, reservation.ends)}
        </span>
        <span>Responsável: {reservation.userName}</span>
        <span>Situação: {statusLabels[reservation.kind][reservation.status]}</span>
      </div>
      {reservation.notes && (
        <div className="mt-5 rounded-[9px] bg-[#f5f8ef] p-4 text-xs">
          <strong>Observações</strong>
          <p className="mt-[7px] whitespace-pre-wrap text-[#8a977d]">{reservation.notes}</p>
        </div>
      )}
      <h3 className="mt-[22px] mb-[15px] text-sm">Histórico de alterações</h3>
      {!history ? (
        <Loading />
      ) : (
        <ol className="flex flex-col gap-[17px]">
          {history.map((event, index) => (
            <li key={index} className="flex gap-3">
              <span className="mt-[5px] inline-block size-2 shrink-0 rounded-full border border-[#b7d09a] bg-[#e1edcd]" />
              <div>
                <strong className="text-[11px]">{historyActionLabel[event.action] ?? event.action}</strong>
                <p className="my-[3px] text-[11px] text-sage">{event.actorName}</p>
                <time className="text-[11px] text-sage">{new Date(event.createdAt).toLocaleString("pt-BR")}</time>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Modal>
  );
}
