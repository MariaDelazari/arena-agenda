import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { findUsers } from "../../../services/userService";
import type { User } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";

export function useUsuarios() {
  const message = useAppMessage();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(() => {
    setLoading(true);
    return findUsers(search)
      .then(setUsers)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar os usuários.")))
      .finally(() => setLoading(false));
  }, [message, search]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  return {
    search,
    users,
    loading,
    setSearch,
    handleCreate: () => navigate("/usuarios/novo"),
    handleEdit: (user: User) => navigate(`/usuarios/${user.id}/editar`),
  };
}
