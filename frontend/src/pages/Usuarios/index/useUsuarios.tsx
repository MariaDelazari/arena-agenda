import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findUsers } from "../../../services/userService";
import type { Paginated, User } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";

const vazio: Paginated<User> = { data: [], meta: { page: 1, limit: 10, total: 0 } };

export function useUsuarios() {
  const message = useAppMessage();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(vazio);
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(() => {
    setLoading(true);
    return findUsers(search, page)
      .then(setResult)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar os usuários.")))
      .finally(() => setLoading(false));
  }, [message, page, search]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  return {
    search,
    result,
    loading,
    setPage,
    handleSearch: (value: string) => {
      setPage(1);
      setSearch(value);
    },
    handleCreate: () => navigate("/usuarios/novo"),
    handleEdit: (user: User) => navigate(`/usuarios/${user.id}/editar`),
  };
}
