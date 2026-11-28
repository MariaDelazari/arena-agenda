import { useForm } from "react-hook-form";
import { useAuth } from "../../contexts/AuthProvider";
import { useAppMessage } from "../../contexts/MessageProvider";
import { changePassword, updateProfile } from "../../services/userService";
import { getApiErrorMessage } from "../../utils/apiError";

export interface PerfilFormValues {
  name: string;
  phone: string;
}

export interface SenhaFormValues {
  currentPassword: string;
  password: string;
}

export function usePerfil() {
  const { user, setUser } = useAuth();
  const message = useAppMessage();
  const perfilForm = useForm<PerfilFormValues>({ defaultValues: { name: user!.name, phone: user!.phone } });
  const senhaForm = useForm<SenhaFormValues>();

  const onSubmitPerfil = perfilForm.handleSubmit(async (values) => {
    try {
      setUser(await updateProfile(values));
      message.success("Perfil atualizado.");
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível atualizar o perfil."));
    }
  });

  const onSubmitSenha = senhaForm.handleSubmit(async (values) => {
    try {
      await changePassword(values);
      setUser(null);
      message.success("Senha alterada. Entre novamente com a nova senha.");
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível alterar a senha."));
    }
  });

  return { user: user!, perfilForm, senhaForm, onSubmitPerfil, onSubmitSenha };
}
