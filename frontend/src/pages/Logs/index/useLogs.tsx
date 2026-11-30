import { useCallback, useEffect, useRef, useState } from "react";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findRequestLogs, findRequestLogSummary } from "../../../services/logService";
import type { Paginated, RequestLog, RequestLogFilters, RequestLogSummary } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";

const REFRESH_MS = 10_000;

const emptyFilters: RequestLogFilters = { page: 1, search: "", module: "", method: "", success: "", dateFrom: "", dateTo: "" };

export function useLogs() {
  const message = useAppMessage();
  const [filters, setFilters] = useState<RequestLogFilters>(emptyFilters);
  const [result, setResult] = useState<Paginated<RequestLog>>({ data: [], meta: { page: 1, limit: 20, total: 0 } });
  const [summary, setSummary] = useState<RequestLogSummary | null>(null);
  const [modules, setModules] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<RequestLog | null>(null);
  const lastRequest = useRef(0);

  const fetchLogs = useCallback(
    (silent: boolean) => {
      const request = ++lastRequest.current;
      if (!silent) setLoading(true);
      return Promise.all([findRequestLogs(filters), findRequestLogSummary()])
        .then(([logs, overview]) => {
          if (request !== lastRequest.current) return;
          setResult(logs);
          setSummary(overview.summary);
          setModules(overview.modules);
        })
        .catch((error) => {
          if (!silent && request === lastRequest.current) message.error(getApiErrorMessage(error, "Não foi possível carregar os logs."));
        })
        .finally(() => {
          if (request === lastRequest.current) setLoading(false);
        });
    },
    [filters, message],
  );

  const reload = useCallback(() => fetchLogs(false), [fetchLogs]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void fetchLogs(true);
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [fetchLogs]);

  const { page: _page, ...rest } = filters;

  return {
    filters,
    result,
    summary,
    modules,
    loading,
    selected,
    canClear: Object.values(rest).some(Boolean),
    reload,
    setSelected,
    setPage: (value: number) => setFilters((current) => ({ ...current, page: value })),
    setFilter: <K extends keyof Omit<RequestLogFilters, "page">>(key: K, value: RequestLogFilters[K]) =>
      setFilters((current) => ({ ...current, [key]: value, page: 1 })),
    clear: () => setFilters(emptyFilters),
  };
}
