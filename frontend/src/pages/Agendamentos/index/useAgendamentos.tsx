import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthProvider";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findGyms } from "../../../services/gymService";
import { cancelReservation, findReservations } from "../../../services/reservationService";
import type { Gym, Reservation, ReservationKind } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";
import { initialFilters, type ReservationListFilters } from "../shared/interface";

export function useAgendamentos(kind: ReservationKind) {
  const { isAdmin } = useAuth();
  const message = useAppMessage();
  const navigate = useNavigate();
  const blocks = kind === "BLOCK";
  const [filters, setFilters] = useState<ReservationListFilters>(initialFilters);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<Reservation>();
  const [canceling, setCanceling] = useState<Reservation>();
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => new Date().toISOString());

  const loadReservations = useCallback(() => {
    setLoading(true);
    return findReservations(kind, filters)
      .then(setReservations)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar os agendamentos.")))
      .finally(() => setLoading(false));
  }, [filters, kind, message]);

  useEffect(() => {
    void loadReservations();
  }, [loadReservations]);

  useEffect(() => {
    findGyms().then(setGyms).catch(() => setGyms([]));
  }, []);

  const handleCancel = async () => {
    setBusy(true);
    try {
      await cancelReservation(kind, canceling!.id);
      message.success(blocks ? "Bloqueio liberado." : "Reserva cancelada. O horário foi liberado.");
      setCanceling(undefined);
      await loadReservations();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível cancelar."));
    } finally {
      setBusy(false);
    }
  };

  const updateFilter = <K extends keyof ReservationListFilters>(key: K, value: ReservationListFilters[K]) =>
    setFilters((current) => ({ ...current, [key]: value }));

  return {
    kind,
    blocks,
    isAdmin,
    filters,
    reservations,
    gyms,
    loading,
    detail,
    canceling,
    busy,
    canClearFilters: JSON.stringify(filters) !== JSON.stringify(initialFilters),
    isEditable: (reservation: Reservation) => reservation.status === "CONFIRMED" && reservation.startsAt > now,
    updateFilter,
    setDetail,
    setCanceling,
    handleCancel,
    handleClearFilters: () => setFilters(initialFilters),
    handleCreate: () => navigate(blocks ? "/bloqueios/novo" : "/agenda"),
    handleEdit: (reservation: Reservation) =>
      navigate(blocks ? `/bloqueios/${reservation.id}/editar` : `/agendamentos/${reservation.id}/remarcar`),
  };
}

export type UseAgendamentos = ReturnType<typeof useAgendamentos>;
