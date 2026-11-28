import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAppMessage } from "../../../../contexts/MessageProvider";
import { createUser, findUserById, updateUserAccess } from "../../../../services/userService";
import { getApiErrorMessage } from "../../../../utils/apiError";
import type { UsuarioFormValues } from "../../shared/interface";

export function useUsuarioForm(id?: string) {
  const form = useForm<UsuarioFormValues>({ defaultValues: { name: "", email: "", password: "", role: "USER", active: true } });
  const message = useAppMessage();
  const navigate = useNavigate();
  const [loadingPage, setLoadingPage] = useState(!!id);

  const handleCancel = useCallback(() => navigate("/usuarios"), [navigate]);

  useEffect(() => {
    if (!id) return;
    findUserById(id)
      .then((user) => form.reset({ name: user.name, email: user.email, password: "", role: user.role, active: user.active }))
      .catch((error) => {
        message.error(getApiErrorMessage(error, "Não foi possível carregar o usuário."));
        handleCancel();
      })
      .finally(() => setLoadingPage(false));
  }, [form, handleCancel, id, message]);

  const onSubmit = form.handleSubmit(async ({ name, email, password, role, active }) => {
    try {
      if (id) {
        await updateUserAccess(id, { role, active });
        message.success("Acesso atualizado. As sessões da conta foram encerradas.");
      } else {
        await createUser({ name: name.trim(), email: email.trim(), password, role });
        message.success("Usuário cadastrado com sucesso!");
      }
      handleCancel();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível salvar o usuário."));
    }
  });

  return { form, loadingPage, handleCancel, onSubmit };
}
