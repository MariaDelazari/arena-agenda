import { CircleCheck, Mail, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { AuthLayout } from "../../components/AuthLayout";
import { PrimaryButton } from "../../components/buttons";
import { TextInput } from "../../components/inputs";
import { useAppMessage } from "../../contexts/MessageProvider";
import { forgotPassword } from "../../services/authService";
import { getApiErrorMessage } from "../../utils/apiError";

export function EsqueciSenha() {
  const message = useAppMessage();
  const { register, handleSubmit, formState } = useForm<{ email: string }>();
  const [sentTo, setSentTo] = useState<string>();

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await forgotPassword(email);
      setSentTo(email);
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível enviar o link."));
    }
  });

  return (
    <AuthLayout
      eyebrow="Recuperar acesso"
      title="Esqueci minha senha"
      subtitle="Informe o email da sua conta para receber um link de redefinição."
      footer={
        <Link to="/login" className="font-medium text-primary hover:underline">
          Voltar para o login
        </Link>
      }
    >
      {sentTo ? (
        <p className="flex items-start gap-3 rounded-lg border border-success/20 bg-success-soft p-4 text-success">
          <CircleCheck className="mt-0.5 size-5 shrink-0" />
          Se houver uma conta ativa com {sentTo}, você receberá um email com o link. Ele vale por 30 minutos.
        </p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <TextInput
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="seu@email.com"
            icon={Mail}
            error={formState.errors.email?.message}
            {...register("email", { required: "Informe seu email." })}
          />
          <PrimaryButton type="submit" full disabled={formState.isSubmitting}>
            <Send className="size-4" />
            {formState.isSubmitting ? "Enviando…" : "Enviar link"}
          </PrimaryButton>
        </form>
      )}
    </AuthLayout>
  );
}
