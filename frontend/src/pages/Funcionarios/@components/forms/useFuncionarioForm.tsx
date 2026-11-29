import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { emptyPerson, toPersonPayload } from "../../../../components/PersonFields";
import { PERMISSOES } from "../../../../constants/permissions";
import { useAuth } from "../../../../contexts/AuthProvider";
import { useAppMessage } from "../../../../contexts/MessageProvider";
import { employeeService } from "../../../../services/peopleService";
import { findPermissionGroups } from "../../../../services/permissionGroupService";
import type { Employee, PermissionGroup } from "../../../../types";
import { getApiErrorMessage } from "../../../../utils/apiError";
import type { FuncionarioFormValues } from "../../shared/interface";

export function useFuncionarioForm(id?: string) {
  const form = useForm<FuncionarioFormValues>({
    defaultValues: { person: emptyPerson(), permissionGroupId: "", hiredOn: "", active: true, email: "", password: "" },
  });
  const { user, can } = useAuth();
  const message = useAppMessage();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<PermissionGroup[]>([]);
  const [employee, setEmployee] = useState<Employee>();
  const [loadingPage, setLoadingPage] = useState(true);

  const handleCancel = useCallback(() => navigate("/funcionarios"), [navigate]);

  useEffect(() => {
    Promise.all([findPermissionGroups(), id ? employeeService.findById(id) : undefined])
      .then(([found, current]) => {
        setGroups(found);
        setEmployee(current);
        form.reset(
          current
            ? { person: toPersonPayload(current.person), permissionGroupId: current.permissionGroup.id, hiredOn: current.hiredOn ?? "", active: current.active, email: "", password: "" }
            : { ...form.getValues(), permissionGroupId: found.find((group) => group.active)?.id ?? "" },
        );
      })
      .catch((error) => {
        message.error(getApiErrorMessage(error, "Não foi possível carregar o funcionário."));
        handleCancel();
      })
      .finally(() => setLoadingPage(false));
  }, [form, handleCancel, id, message]);

  const onSubmit = form.handleSubmit(async ({ person, permissionGroupId, hiredOn, active, email, password }) => {
    try {
      if (id) {
        await employeeService.update(id, { person, permissionGroupId: permissionGroupId || employee!.permissionGroup.id, hiredOn, active });
        message.success("Funcionário atualizado.");
      } else {
        await employeeService.create({ person, permissionGroupId, hiredOn, login: { email: email || person.email, password } });
        message.success("Funcionário cadastrado.");
      }
      handleCancel();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível salvar o funcionário."));
    }
  });

  const editingSelf = Boolean(employee && user && employee.login?.email === user.email);
  const assignable = groups.filter(
    (group) => group.id === employee?.permissionGroup.id || can(PERMISSOES.GRUPOS_PERMISSAO_GERENCIAR) || can(...group.permissions),
  );

  return { form, groups: assignable, employee, editingSelf, loadingPage, handleCancel, onSubmit };
}
