import { KeyRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AuthLayout } from "../../components/AuthLayout";
import { PrimaryButton } from "../../components/buttons";
import { PasswordInput } from "../../components/inputs";
import { useAppMessage } from "../../contexts/MessageProvider";
import { resetPassword } from "../../services/authService";
import { getApiErrorMessage } from "../../utils/apiError";
import { PASSWORD_HINT, passwordRules } from "../../utils/password";

export function RedefinirSenha() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const navigate = useNavigate();
  const message = useAppMessage();
  const { register, handleSubmit, watch, formState } = useForm<{ password: string; confirm: string }>();

  const onSubmit = handleSubmit(async ({ password }) => {
    try {
      await resetPassword({ token, password });
      message.success("Senha redefinida. Entre com a nova senha.");
      navigate("/login");
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível redefinir a senha."));
    }
  });

  return (
    <AuthLayout
      eyebrow="Recuperar acesso"
      title="Criar nova senha"
      subtitle="Escolha uma senha nova para a sua conta."
      footer={
        <Link to="/esqueci-senha" className="font-medium text-primary hover:underline">
          Pedir um novo link
        </Link>
      }
    >
      {token ? (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <PasswordInput
            label="Nova senha"
            autoComplete="new-password"
            error={formState.errors.password?.message}
            help={PASSWORD_HINT}
            {...register("password", { validate: passwordRules })}
          />
          <PasswordInput
            label="Confirme a nova senha"
            autoComplete="new-password"
            error={formState.errors.confirm?.message}
            {...register("confirm", { validate: (value) => value === watch("password") || "As senhas não conferem." })}
          />
          <PrimaryButton type="submit" full disabled={formState.isSubmitting}>
            <KeyRound className="size-4" />
            {formState.isSubmitting ? "Salvando…" : "Redefinir senha"}
          </PrimaryButton>
        </form>
      ) : (
        <p className="rounded-lg bg-warning-soft p-4 text-warning">Link inválido. Peça um novo link de redefinição.</p>
      )}
    </AuthLayout>
  );
}
