import { useNavigate } from "react-router-dom";
import { PERMISSOES } from "../../../constants/permissions";
import { useAuth } from "../../../contexts/AuthProvider";
import { usePaginatedSearch } from "../../../hooks/usePaginatedSearch";
import { employeeService } from "../../../services/peopleService";
import type { Employee } from "../../../types";

export function useFuncionarios() {
  const { can } = useAuth();
  const navigate = useNavigate();
  const list = usePaginatedSearch<Employee>(employeeService.findAll, "Não foi possível carregar os funcionários.");

  return {
    list,
    handleCreate: can(PERMISSOES.FUNCIONARIOS_CRIAR) ? () => navigate("/funcionarios/novo") : undefined,
    handleEdit: can(PERMISSOES.FUNCIONARIOS_EDITAR) ? (employee: Employee) => navigate(`/funcionarios/${employee.id}/editar`) : undefined,
  };
}
