import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthProvider";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findGyms } from "../../../services/gymService";
import { cancelReservation, findReservations } from "../../../services/reservationService";
import type { Gym, Paginated, Reservation, ReservationKind } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";
import { initialFilters, type ReservationListFilters } from "../shared/interface";

const vazio: Paginated<Reservation> = { data: [], meta: { page: 1, limit: 10, total: 0 } };

export function useReservas(kind: ReservationKind, fixedGymId?: string) {
  const { isAdmin } = useAuth();
  const message = useAppMessage();
  const navigate = useNavigate();
  const blocks = kind === "BLOCK";
  const [startFilters] = useState<ReservationListFilters>(() => ({ ...initialFilters, gymId: fixedGymId ?? "" }));
  const [filters, setFilters] = useState(startFilters);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(vazio);
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<Reservation>();
  const [canceling, setCanceling] = useState<Reservation>();
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => new Date().toISOString());

  const loadReservations = useCallback(() => {
    setLoading(true);
    return findReservations(kind, { ...filters, page })
      .then(setResult)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar as reservas.")))
      .finally(() => setLoading(false));
  }, [filters, kind, message, page]);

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
      message.success(blocks ? "Bloqueio liberado." : "Reserva cancelada.");
      setCanceling(undefined);
      await loadReservations();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível cancelar."));
    } finally {
      setBusy(false);
    }
  };

  const updateFilter = <K extends keyof ReservationListFilters>(key: K, value: ReservationListFilters[K]) => {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
  };

  return {
    kind,
    blocks,
    fixedGym: Boolean(fixedGymId),
    isAdmin,
    filters,
    result,
    gyms,
    loading,
    detail,
    canceling,
    busy,
    canClearFilters: JSON.stringify(filters) !== JSON.stringify(startFilters),
    isEditable: (reservation: Reservation) => reservation.status === "CONFIRMED" && reservation.startsAt > now,
    updateFilter,
    setPage,
    setDetail,
    setCanceling,
    handleCancel,
    handleClearFilters: () => {
      setPage(1);
      setFilters(startFilters);
    },
    handleCreate: () => navigate(blocks ? `/bloqueios/novo${fixedGymId ? `?ginasio=${fixedGymId}` : ""}` : "/agendamentos/novo"),
    handleEdit: (reservation: Reservation) =>
      navigate(blocks ? `/bloqueios/${reservation.id}/editar` : `/agendamentos/${reservation.id}/editar`),
  };
}

export type UseReservas = ReturnType<typeof useReservas>;
