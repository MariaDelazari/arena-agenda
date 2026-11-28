import { ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { PrimaryButton } from "../../components/buttons";
import { AuthLayout } from "../../components/AuthLayout";
import { TextInput } from "../../components/inputs";
import { useAuth } from "../../contexts/AuthProvider";
import { useAppMessage } from "../../contexts/MessageProvider";
import { getApiErrorMessage } from "../../utils/apiError";
import { passwordRules, PASSWORD_HINT } from "../../utils/password";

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
    <AuthLayout title="Seu próximo jogo começa aqui." description="Crie sua conta para organizar horários e reservar seu espaço.">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-[18px]">
        <TextInput
          label="Como podemos chamar você?"
          autoComplete="name"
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
          error={errors.email?.message}
          {...register("email", { required: "Informe seu email." })}
        />
        <TextInput
          label="Crie uma senha"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          help={PASSWORD_HINT}
          {...register("password", { validate: passwordRules })}
        />
        <PrimaryButton type="submit" full disabled={isSubmitting}>
          {isSubmitting ? "Aguarde…" : "Criar minha conta"}
          <ArrowRight size={18} />
        </PrimaryButton>
      </form>
    </AuthLayout>
  );
}
