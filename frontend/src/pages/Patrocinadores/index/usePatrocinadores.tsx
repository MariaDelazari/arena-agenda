import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PERMISSOES } from "../../../constants/permissions";
import { useAuth } from "../../../contexts/AuthProvider";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { usePaginatedSearch } from "../../../hooks/usePaginatedSearch";
import { sponsorService } from "../../../services/peopleService";
import type { Sponsor } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";

export function usePatrocinadores() {
  const { can } = useAuth();
  const message = useAppMessage();
  const navigate = useNavigate();
  const list = usePaginatedSearch<Sponsor>(sponsorService.findAll, "Não foi possível carregar os patrocinadores.");
  const [deleting, setDeleting] = useState<Sponsor>();
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    setBusy(true);
    try {
      await sponsorService.remove(deleting!.id);
      message.success("Patrocinador excluído.");
      setDeleting(undefined);
      await list.reload();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível excluir o patrocinador."));
    } finally {
      setBusy(false);
    }
  };

  return {
    list,
    deleting,
    busy,
    setDeleting,
    handleDelete,
    handleCreate: can(PERMISSOES.PATROCINADORES_CRIAR) ? () => navigate("/patrocinadores/novo") : undefined,
    handleEdit: can(PERMISSOES.PATROCINADORES_EDITAR) ? (sponsor: Sponsor) => navigate(`/patrocinadores/${sponsor.id}/editar`) : undefined,
    handleAskDelete: can(PERMISSOES.PATROCINADORES_EXCLUIR) ? setDeleting : undefined,
  };
}
