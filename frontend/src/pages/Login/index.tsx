import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { LogIn, Mail } from "lucide-react";
import { PrimaryButton } from "../../components/buttons";
import { AuthLayout } from "../../components/AuthLayout";
import { PasswordInput, TextInput } from "../../components/inputs";
import { useAuth } from "../../contexts/AuthProvider";
import { useAppMessage } from "../../contexts/MessageProvider";
import { getApiErrorMessage } from "../../utils/apiError";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Bom dia";
  return hour < 18 ? "Boa tarde" : "Boa noite";
}

interface LoginFormValues {
  email: string;
  password: string;
}

export function Login() {
  const { signIn } = useAuth();
  const message = useAppMessage();
  const { register, handleSubmit, formState } = useForm<LoginFormValues>();
  const { errors, isSubmitting } = formState;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await signIn(values);
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível entrar."));
    }
  });

  return (
    <AuthLayout
      eyebrow={greeting()}
      title="Bem-vindo de volta"
      subtitle="Entre com seu email e senha para acessar suas reservas."
      footer={
        <>
          Ainda não tem conta?{" "}
          <Link to="/cadastro" className="font-medium text-primary hover:underline">
            Criar conta
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <TextInput
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="seu@email.com"
          icon={Mail}
          error={errors.email?.message}
          {...register("email", { required: "Informe seu email." })}
        />
        <PasswordInput
          label="Senha"
          autoComplete="current-password"
          placeholder="Sua senha"
          error={errors.password?.message}
          {...register("password", { required: "Informe sua senha." })}
        />
        <Link to="/esqueci-senha" className="-mt-2 self-end text-sm font-medium text-primary hover:underline">
          Esqueci minha senha
        </Link>
        <PrimaryButton type="submit" full disabled={isSubmitting}>
          <LogIn className="size-4" />
          {isSubmitting ? "Entrando…" : "Entrar"}
        </PrimaryButton>
      </form>
    </AuthLayout>
  );
}
