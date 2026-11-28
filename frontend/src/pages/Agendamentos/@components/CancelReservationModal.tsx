import { DangerButton, SecondaryButton } from "../../../components/buttons";
import { FormActions } from "../../../components/FormActions";
import { Modal } from "../../../components/Modal";
import type { Reservation } from "../../../types";
import { dateLabel, timeRange } from "../../../utils/format";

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
      title={block ? "Liberar este bloqueio?" : "Cancelar esta reserva?"}
      description="O registro e seu histórico serão preservados, e o horário será liberado."
      onClose={onClose}
    >
      <div className="flex flex-col gap-2 rounded-[10px] bg-soft p-5 text-xs text-[#839271]">
        <strong className="text-sm text-ink">{reservation.title}</strong>
        <span>{reservation.gymName}</span>
        <span>
          {dateLabel(reservation.date)} · {timeRange(reservation.starts, reservation.ends)}
        </span>
      </div>
      <FormActions>
        <SecondaryButton disabled={busy} onClick={onClose}>
          Voltar
        </SecondaryButton>
        <DangerButton disabled={busy} onClick={onConfirm}>
          {busy ? "Aguarde…" : block ? "Liberar bloqueio" : "Confirmar cancelamento"}
        </DangerButton>
      </FormActions>
    </Modal>
  );
}
