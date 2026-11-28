import { useEffect, useState } from "react";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findDashboard } from "../../../services/dashboardService";
import { findReservations } from "../../../services/reservationService";
import type { Dashboard, Reservation } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";

export function useVisaoGeral() {
  const message = useAppMessage();
  const [dashboard, setDashboard] = useState<Dashboard>();
  const [upcoming, setUpcoming] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([findDashboard(), findReservations("BOOKING", { status: "CONFIRMED" })])
      .then(([summary, bookings]) => {
        setDashboard(summary);
        setUpcoming(bookings.sort((a, b) => a.startsAt.localeCompare(b.startsAt)).slice(0, 4));
      })
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar a visão geral.")))
      .finally(() => setLoading(false));
  }, [message]);

  return { dashboard, upcoming, loading };
}
