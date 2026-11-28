import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAppMessage } from "../../../../contexts/MessageProvider";
import { findUserById, updateUserAccess } from "../../../../services/userService";
import type { User } from "../../../../types";
import { getApiErrorMessage } from "../../../../utils/apiError";
import type { UsuarioFormValues } from "../../shared/interface";

export function useUsuarioForm(id: string) {
  const form = useForm<UsuarioFormValues>({ defaultValues: { role: "USER", active: true } });
  const message = useAppMessage();
  const navigate = useNavigate();
  const [user, setUser] = useState<User>();
  const [loadingPage, setLoadingPage] = useState(true);

  const handleCancel = useCallback(() => navigate("/usuarios"), [navigate]);

  useEffect(() => {
    findUserById(id)
      .then((found) => {
        setUser(found);
        form.reset({ role: found.role, active: found.active });
      })
      .catch((error) => {
        message.error(getApiErrorMessage(error, "Não foi possível carregar o usuário."));
        handleCancel();
      })
      .finally(() => setLoadingPage(false));
  }, [form, handleCancel, id, message]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await updateUserAccess(id, values);
      message.success("Permissões atualizadas. As sessões da conta foram encerradas.");
      handleCancel();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível atualizar o acesso."));
    }
  });

  return { form, user, loadingPage, handleCancel, onSubmit };
}
