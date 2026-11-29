import { useCallback, useEffect, useState } from "react";
import { useAppMessage } from "../contexts/MessageProvider";
import type { Paginated, PeopleFilters } from "../types";
import { getApiErrorMessage } from "../utils/apiError";

export type ActiveFilter = "" | "true" | "false";

export function usePaginatedSearch<T>(fetcher: (filters: PeopleFilters) => Promise<Paginated<T>>, errorMessage: string) {
  const message = useAppMessage();
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<ActiveFilter>("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Paginated<T>>({ data: [], meta: { page: 1, limit: 10, total: 0 } });
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    setLoading(true);
    return fetcher({ search, page, active: active ? active === "true" : undefined })
      .then(setResult)
      .catch((error) => message.error(getApiErrorMessage(error, errorMessage)))
      .finally(() => setLoading(false));
  }, [active, errorMessage, fetcher, message, page, search]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    search,
    active,
    result,
    loading,
    setPage,
    reload,
    canClear: Boolean(search || active),
    handleSearch: (value: string) => {
      setPage(1);
      setSearch(value);
    },
    handleActive: (value: ActiveFilter) => {
      setPage(1);
      setActive(value);
    },
    handleClear: () => {
      setPage(1);
      setSearch("");
      setActive("");
    },
  };
}
