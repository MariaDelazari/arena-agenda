import { useEffect, useState } from "react";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findDashboard } from "../../../services/dashboardService";
import type { Dashboard } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";

export function useVisaoGeral() {
  const message = useAppMessage();
  const [dashboard, setDashboard] = useState<Dashboard>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    findDashboard()
      .then(setDashboard)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar a visão geral.")))
      .finally(() => setLoading(false));
  }, [message]);

  return { dashboard, loading };
}
