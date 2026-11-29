import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PERMISSOES } from "../../../constants/permissions";
import { useAuth } from "../../../contexts/AuthProvider";
import { useAppMessage } from "../../../contexts/MessageProvider";
import type { ActiveFilter } from "../../../hooks/usePaginatedSearch";
import { deletePermissionGroup, findPermissionGroups } from "../../../services/permissionGroupService";
import type { PermissionGroup } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";

export function useGruposPermissao() {
  const { can } = useAuth();
  const message = useAppMessage();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<ActiveFilter>("");
  const [groups, setGroups] = useState<PermissionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<PermissionGroup>();
  const [busy, setBusy] = useState(false);
  const canManage = can(PERMISSOES.GRUPOS_PERMISSAO_GERENCIAR);

  const load = useCallback(() => {
    setLoading(true);
    return findPermissionGroups({ search, active: active ? active === "true" : undefined })
      .then(setGroups)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar os grupos.")))
      .finally(() => setLoading(false));
  }, [active, message, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deletePermissionGroup(deleting!.id);
      message.success("Grupo excluído.");
      setDeleting(undefined);
      await load();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível excluir o grupo."));
    } finally {
      setBusy(false);
    }
  };

  return {
    search,
    active,
    groups,
    loading,
    deleting,
    busy,
    canManage,
    setSearch,
    setActive,
    setDeleting,
    handleDelete,
    canClearFilters: Boolean(search || active),
    handleClearFilters: () => {
      setSearch("");
      setActive("");
    },
    handleCreate: () => navigate("/grupos-permissao/novo"),
    handleEdit: (group: PermissionGroup) => navigate(`/grupos-permissao/${group.id}/editar`),
  };
}
