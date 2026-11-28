import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { Mail, User, UserPlus } from "lucide-react";
import { PrimaryButton } from "../../components/buttons";
import { AuthLayout } from "../../components/AuthLayout";
import { PasswordInput, TextInput } from "../../components/inputs";
import { useAuth } from "../../contexts/AuthProvider";
import { useAppMessage } from "../../contexts/MessageProvider";
import { getApiErrorMessage } from "../../utils/apiError";
import { PASSWORD_HINT, passwordRules } from "../../utils/password";

interface CadastroFormValues {
  name: string;
  email: string;
  password: string;
}

export function Cadastro() {
  const { signUp } = useAuth();
  const message = useAppMessage();
  const { register, handleSubmit, formState } = useForm<CadastroFormValues>();
  const { errors, isSubmitting } = formState;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await signUp(values);
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível criar a conta."));
    }
  });

  return (
    <AuthLayout
      eyebrow="Novo por aqui?"
      title="Criar conta"
      subtitle="Cadastre-se para reservar horários nos ginásios."
      footer={
        <>
          Já tem conta?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Entrar
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <TextInput
          label="Nome"
          autoComplete="name"
          placeholder="Seu nome completo"
          icon={User}
          error={errors.name?.message}
          {...register("name", {
            required: "Informe seu nome.",
            minLength: { value: 2, message: "Use ao menos 2 caracteres." },
            maxLength: { value: 100, message: "Use até 100 caracteres." },
          })}
        />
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
          autoComplete="new-password"
          error={errors.password?.message}
          help={PASSWORD_HINT}
          {...register("password", { validate: passwordRules })}
        />
        <PrimaryButton type="submit" full disabled={isSubmitting}>
          <UserPlus className="size-4" />
          {isSubmitting ? "Criando…" : "Criar conta"}
        </PrimaryButton>
      </form>
    </AuthLayout>
  );
}
