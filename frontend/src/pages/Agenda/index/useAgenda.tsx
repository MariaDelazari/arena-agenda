import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findGyms } from "../../../services/gymService";
import { findReservationById } from "../../../services/reservationService";
import type { Gym, Reservation } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";

export function useAgenda() {
  const { id } = useParams();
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
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar a agenda.")))
      .finally(() => setLoading(false));
  }, [id, message]);

  const handleDone = (reservation: Reservation) => {
    message.success(`Reserva ${id ? "remarcada" : "confirmada"}: ${reservation.gymName}.`);
    navigate("/agendamentos");
  };

  return {
    id,
    gyms,
    editing,
    loading,
    initialGymId: searchParams.get("ginasio") ?? undefined,
    handleDone,
    handleBack: () => navigate(id ? "/agendamentos" : "/ginasios"),
    handleGyms: () => navigate("/ginasios"),
  };
}
