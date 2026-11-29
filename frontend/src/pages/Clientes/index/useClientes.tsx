import { useCallback, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PERMISSOES } from "../../../constants/permissions";
import { useAuth } from "../../../contexts/AuthProvider";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { usePaginatedSearch } from "../../../hooks/usePaginatedSearch";
import { clientService } from "../../../services/peopleService";
import type { Client, ClientStatus, PeopleFilters } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";

export type SituacaoFilter = "" | "pendente" | "recusado";

const statusBySituacao: Record<SituacaoFilter, ClientStatus | undefined> = { "": undefined, pendente: "PENDING", recusado: "REJECTED" };

export function useClientes() {
  const { can } = useAuth();
  const message = useAppMessage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const situacao = (searchParams.get("situacao") ?? "") as SituacaoFilter;
  const status = statusBySituacao[situacao];
  const [reviewing, setReviewing] = useState<string>();

  const fetcher = useCallback((filters: PeopleFilters) => clientService.findAll({ ...filters, status }), [status]);
  const list = usePaginatedSearch<Client>(fetcher, "Não foi possível carregar os clientes.");

  const review = async (client: Client, approve: boolean) => {
    setReviewing(client.id);
    try {
      await (approve ? clientService.approve(client.id) : clientService.reject(client.id));
      message.success(approve ? "Cadastro aprovado. O cliente já pode entrar." : "Cadastro recusado.");
      await list.reload();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível revisar o cadastro."));
    } finally {
      setReviewing(undefined);
    }
  };

  return {
    list,
    situacao,
    reviewing,
    canReview: can(PERMISSOES.CLIENTES_APROVAR),
    handleSituacao: (value: SituacaoFilter) => setSearchParams(value ? { situacao: value } : {}),
    handleApprove: (client: Client) => review(client, true),
    handleReject: (client: Client) => review(client, false),
    handleCreate: can(PERMISSOES.CLIENTES_CRIAR) ? () => navigate("/clientes/novo") : undefined,
    handleEdit: can(PERMISSOES.CLIENTES_EDITAR) ? (client: Client) => navigate(`/clientes/${client.id}/editar`) : undefined,
  };
}
