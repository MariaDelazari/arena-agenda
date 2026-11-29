import { Contact } from "lucide-react";
import { FormProvider } from "react-hook-form";
import { FormPage } from "../../../../components/FormPage";
import { FormSection } from "../../../../components/FormSection";
import { PasswordInput, SwitchInput, TextInput } from "../../../../components/inputs";
import { PersonFields } from "../../../../components/PersonFields";
import { PASSWORD_HINT, passwordRules } from "../../../../utils/password";
import { useClienteForm } from "./useClienteForm";

interface ClienteFormPageProps {
  id?: string;
  title: string;
  subtitle: string;
}

export function ClienteFormPage({ id, title, subtitle }: ClienteFormPageProps) {
  const { form, client, loadingPage, handleCancel, onSubmit } = useClienteForm(id);
  const { register, formState, watch } = form;
  const editing = Boolean(id);
  const withLogin = watch("withLogin");

  return (
    <FormProvider {...form}>
      <FormPage
        icon={Contact}
        title={title}
        subtitle={subtitle}
        formId="cliente-form"
        submitLabel={editing ? "Salvar alterações" : "Cadastrar cliente"}
        busy={formState.isSubmitting}
        loading={loadingPage}
        onCancel={handleCancel}
        onSubmit={onSubmit}
      >
        <FormSection title="Dados do cliente" description="Pode ser uma pessoa, um time ou uma entidade (associação, escola).">
          <PersonFields />
          <TextInput label="Equipe ou entidade" optional placeholder="Ex.: Leões Futsal" {...register("team")} />
        </FormSection>
        <FormSection title="Acesso ao sistema" description="Com acesso, o próprio cliente consulta a agenda e faz as reservas.">
          {editing ? (
            <p className="rounded-lg bg-page px-4 py-3 text-muted">
              Login: <strong className="text-ink">{client?.login?.email ?? "sem acesso"}</strong>
            </p>
          ) : (
            <>
              <SwitchInput label="Criar acesso para reservar" description="Envie o email e a senha para o cliente." {...register("withLogin")} />
              {withLogin && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput label="Email de acesso" optional="se vazio, usa o email acima" type="email" {...register("email")} />
                  <PasswordInput
                    label="Senha inicial"
                    autoComplete="new-password"
                    error={formState.errors.password?.message}
                    help={PASSWORD_HINT}
                    {...register("password", { validate: (value) => (withLogin ? passwordRules(value) : true) })}
                  />
                </div>
              )}
            </>
          )}
        </FormSection>
        {editing && (
          <FormSection title="Situação" description="Clientes inativos não conseguem entrar no sistema.">
            <SwitchInput label="Cliente ativo" {...register("active")} />
          </FormSection>
        )}
      </FormPage>
    </FormProvider>
  );
}
