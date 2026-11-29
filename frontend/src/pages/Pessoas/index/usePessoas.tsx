import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PERMISSOES } from "../../../constants/permissions";
import { useAuth } from "../../../contexts/AuthProvider";
import { usePaginatedSearch } from "../../../hooks/usePaginatedSearch";
import { personService } from "../../../services/peopleService";
import type { PeopleFilters, PersonRole, PersonWithRoles } from "../../../types";

export function usePessoas() {
  const { can } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<PersonRole | "">("");
  const fetcher = useCallback((filters: PeopleFilters) => personService.findAll({ ...filters, role: role || undefined }), [role]);
  const list = usePaginatedSearch<PersonWithRoles>(fetcher, "Não foi possível carregar as pessoas.");

  const links = (person: PersonWithRoles) =>
    [
      person.employeeId && can(PERMISSOES.FUNCIONARIOS_EDITAR) && { label: "Funcionário", to: `/funcionarios/${person.employeeId}/editar` },
      person.clientId && can(PERMISSOES.CLIENTES_EDITAR) && { label: "Cliente", to: `/clientes/${person.clientId}/editar` },
      person.sponsorId && can(PERMISSOES.PATROCINADORES_EDITAR) && { label: "Patrocinador", to: `/patrocinadores/${person.sponsorId}/editar` },
    ].filter((link): link is { label: string; to: string } => Boolean(link));

  return {
    list,
    role,
    links,
    handleRole: (value: PersonRole | "") => {
      list.setPage(1);
      setRole(value);
    },
    handleClear: () => {
      list.handleClear();
      setRole("");
    },
    handleOpen: (to: string) => navigate(to),
  };
}
