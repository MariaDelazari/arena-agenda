import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PERMISSOES } from "../../../constants/permissions";
import { useAuth } from "../../../contexts/AuthProvider";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { deleteGym, findGyms } from "../../../services/gymService";
import type { Gym } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";
import type { GinasioStatusFilter } from "../shared/interface";

export function useGinasios() {
  const { can } = useAuth();
  const canManage = can(PERMISSOES.GINASIOS_EDITAR);
  const message = useAppMessage();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<GinasioStatusFilter>("");
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [allGyms, setAllGyms] = useState<Gym[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<Gym>();
  const [busy, setBusy] = useState(false);

  const loadGyms = useCallback(() => {
    setLoading(true);
    return findGyms({ search, active: status ? status === "true" : undefined })
      .then(setGyms)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar os ginásios.")))
      .finally(() => setLoading(false));
  }, [message, search, status]);

  const loadAllGyms = useCallback(() => findGyms().then(setAllGyms).catch(() => setAllGyms([])), []);

  useEffect(() => {
    void loadGyms();
  }, [loadGyms]);

  useEffect(() => {
    void loadAllGyms();
  }, [loadAllGyms]);

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteGym(deleting!.id);
      message.success("Ginásio excluído.");
      setDeleting(undefined);
      await Promise.all([loadGyms(), loadAllGyms()]);
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível excluir o ginásio."));
    } finally {
      setBusy(false);
    }
  };

  return {
    canManage,
    canCreate: can(PERMISSOES.GINASIOS_CRIAR),
    canDelete: can(PERMISSOES.GINASIOS_EXCLUIR),
    canConfigure: can(PERMISSOES.FUNCIONAMENTO_CONFIGURAR),
    search,
    status,
    gyms,
    allGyms,
    loading,
    canClearFilters: Boolean(search || status),
    handleClearFilters: () => {
      setSearch("");
      setStatus("");
    },
    deleting,
    busy,
    setSearch,
    setStatus,
    setDeleting,
    handleDelete,
    handleCreate: () => navigate("/ginasios/novo"),
    handleEdit: (gym: Gym) => navigate(`/ginasios/${gym.id}/editar`),
    handleAgenda: (gym: Gym) => navigate(`/agendamentos?visao=semana&ginasio=${gym.id}`),
    handleSchedule: (gym: Gym) => navigate(`/funcionamento?ginasio=${gym.id}`),
  };
}
