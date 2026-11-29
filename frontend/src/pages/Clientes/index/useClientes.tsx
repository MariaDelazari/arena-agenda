import { useNavigate } from "react-router-dom";
import { PERMISSOES } from "../../../constants/permissions";
import { useAuth } from "../../../contexts/AuthProvider";
import { usePaginatedSearch } from "../../../hooks/usePaginatedSearch";
import { clientService } from "../../../services/peopleService";
import type { Client } from "../../../types";

export function useClientes() {
  const { can } = useAuth();
  const navigate = useNavigate();
  const list = usePaginatedSearch<Client>(clientService.findAll, "Não foi possível carregar os clientes.");

  return {
    list,
    handleCreate: can(PERMISSOES.CLIENTES_CRIAR) ? () => navigate("/clientes/novo") : undefined,
    handleEdit: can(PERMISSOES.CLIENTES_EDITAR) ? (client: Client) => navigate(`/clientes/${client.id}/editar`) : undefined,
  };
}
