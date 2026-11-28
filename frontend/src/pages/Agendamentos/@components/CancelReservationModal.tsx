import { DangerButton, SecondaryButton } from "../../../components/buttons";
import { FormActions } from "../../../components/FormActions";
import { Modal } from "../../../components/Modal";
import type { Reservation } from "../../../types";
import { formatDate, timeRange } from "../../../utils/format";

interface CancelReservationModalProps {
  reservation: Reservation;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function CancelReservationModal({ reservation, busy, onConfirm, onClose }: CancelReservationModalProps) {
  const block = reservation.kind === "BLOCK";

  return (
    <Modal
      title={block ? "Liberar bloqueio" : "Cancelar reserva"}
      description="O registro e o histórico são mantidos e o horário fica livre."
      onClose={onClose}
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="text-muted">{block ? "Motivo" : "Atividade"}</dt>
        <dd>{reservation.title}</dd>
        <dt className="text-muted">Ginásio</dt>
        <dd>{reservation.gymName}</dd>
        <dt className="text-muted">Data</dt>
        <dd>
          {formatDate(reservation.date)}, {timeRange(reservation.starts, reservation.ends)}
        </dd>
      </dl>
      <FormActions>
        <SecondaryButton disabled={busy} onClick={onClose}>
          Voltar
        </SecondaryButton>
        <DangerButton disabled={busy} onClick={onConfirm}>
          {busy ? "Aguarde…" : block ? "Liberar bloqueio" : "Cancelar reserva"}
        </DangerButton>
      </FormActions>
    </Modal>
  );
}
