import { useCallback, useEffect, useState } from "react";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findDashboard } from "../../../services/dashboardService";
import type { Dashboard } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";

export function useDashboard() {
  const message = useAppMessage();
  const [dashboard, setDashboard] = useState<Dashboard>();
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    setLoading(true);
    return findDashboard()
      .then(setDashboard)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar o dashboard.")))
      .finally(() => setLoading(false));
  }, [message]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { dashboard, loading, reload };
}
