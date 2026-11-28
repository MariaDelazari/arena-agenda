import { ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { PrimaryButton } from "../../components/buttons";
import { AuthLayout } from "../../components/AuthLayout";
import { TextInput } from "../../components/inputs";
import { useAuth } from "../../contexts/AuthProvider";
import { useAppMessage } from "../../contexts/MessageProvider";
import { getApiErrorMessage } from "../../utils/apiError";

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
    <AuthLayout title="Bom ter você de volta." description="Entre para consultar a agenda e seus agendamentos.">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-[18px]">
        <TextInput
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email", { required: "Informe seu email." })}
        />
        <TextInput
          label="Sua senha"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password", { required: "Informe sua senha." })}
        />
        <PrimaryButton type="submit" full disabled={isSubmitting}>
          {isSubmitting ? "Aguarde…" : "Entrar na Arena"}
          <ArrowRight size={18} />
        </PrimaryButton>
      </form>
    </AuthLayout>
  );
}
