import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findGyms } from "../../../services/gymService";
import { findReservationById } from "../../../services/reservationService";
import type { Gym, Reservation } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";

export function useReservaPage(id?: string) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const message = useAppMessage();
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [editing, setEditing] = useState<Reservation>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([findGyms({ active: true }), id ? findReservationById("BOOKING", id) : undefined])
      .then(([activeGyms, reservation]) => {
        setGyms(activeGyms);
        setEditing(reservation);
      })
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar os dados da reserva.")))
      .finally(() => setLoading(false));
  }, [id, message]);

  const start = searchParams.get("inicio");

  return {
    gyms,
    editing,
    loading,
    initial: {
      gymId: searchParams.get("ginasio") ?? undefined,
      date: searchParams.get("data") ?? undefined,
      start: start === null ? undefined : Number(start),
    },
    handleDone: (reservation: Reservation) => {
      message.success(`Reserva ${id ? "remarcada" : "confirmada"}: ${reservation.gymName}.`);
      navigate("/agendamentos?visao=lista");
    },
    handleBack: () => navigate(-1),
  };
}
