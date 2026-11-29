import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAppMessage } from "../../../../contexts/MessageProvider";
import {
  createPermissionGroup,
  findPermissionCatalog,
  findPermissionGroupById,
  updatePermissionGroup,
} from "../../../../services/permissionGroupService";
import type { PermissionCatalogGroup } from "../../../../types";
import { getApiErrorMessage } from "../../../../utils/apiError";
import type { GrupoPermissaoFormValues } from "../../shared/interface";

export function useGrupoPermissaoForm(id?: string) {
  const form = useForm<GrupoPermissaoFormValues>({ defaultValues: { name: "", description: "", active: true, permissions: [] } });
  const message = useAppMessage();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState<PermissionCatalogGroup[]>([]);
  const [loadingPage, setLoadingPage] = useState(true);

  const handleCancel = useCallback(() => navigate("/grupos-permissao"), [navigate]);

  useEffect(() => {
    Promise.all([findPermissionCatalog(), id ? findPermissionGroupById(id) : undefined])
      .then(([found, group]) => {
        setCatalog(found);
        if (group) form.reset({ name: group.name, description: group.description, active: group.active, permissions: group.permissions });
      })
      .catch((error) => {
        message.error(getApiErrorMessage(error, "Não foi possível carregar o grupo."));
        handleCancel();
      })
      .finally(() => setLoadingPage(false));
  }, [form, handleCancel, id, message]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (id) await updatePermissionGroup(id, values);
      else await createPermissionGroup(values);
      message.success(id ? "Grupo atualizado." : "Grupo cadastrado.");
      handleCancel();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível salvar o grupo."));
    }
  });

  return { form, catalog, loadingPage, handleCancel, onSubmit };
}
