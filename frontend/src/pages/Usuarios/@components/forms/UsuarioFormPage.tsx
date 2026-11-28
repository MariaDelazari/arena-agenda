import { Save } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { PrimaryButton, SecondaryButton } from "../../../../components/buttons";
import { FormActions } from "../../../../components/FormActions";
import { CheckboxInput, SelectInput, TextInput } from "../../../../components/inputs";
import { Loading } from "../../../../components/Loading";
import { PageHeader } from "../../../../components/PageHeader";
import { Panel, PanelBody } from "../../../../components/Panel";
import { PASSWORD_HINT, passwordRules } from "../../../../utils/password";
import { roleOptions, type UsuarioFormValues } from "../../shared/interface";

interface UsuarioFormPageProps {
  title: string;
  subtitle: string;
  form: UseFormReturn<UsuarioFormValues>;
  editing?: boolean;
  loadingPage?: boolean;
  onCancel: () => void;
  onSubmit: () => void;
}

export function UsuarioFormPage({ title, subtitle, form, editing = false, loadingPage = false, onCancel, onSubmit }: UsuarioFormPageProps) {
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;

  const actions = (
    <>
      <SecondaryButton onClick={onCancel}>Cancelar</SecondaryButton>
      <PrimaryButton type="submit" form="usuario-form" disabled={isSubmitting || loadingPage}>
        <Save size={16} />
        {isSubmitting ? "Salvando…" : "Salvar"}
      </PrimaryButton>
    </>
  );

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} actions={actions} />
      <Panel className="max-w-2xl">
        {loadingPage ? (
          <Loading />
        ) : (
          <PanelBody>
            <form id="usuario-form" onSubmit={onSubmit} noValidate className="flex flex-col gap-[18px]">
              <div className="grid gap-[17px] sm:grid-cols-2">
                <TextInput
                  label="Nome"
                  disabled={editing}
                  error={errors.name?.message}
                  {...register("name", {
                    required: !editing && "Informe o nome.",
                    minLength: { value: 2, message: "Use ao menos 2 caracteres." },
                  })}
                />
                <TextInput
                  label="Email"
                  type="email"
                  disabled={editing}
                  error={errors.email?.message}
                  {...register("email", { required: !editing && "Informe o email." })}
                />
              </div>
              {!editing && (
                <TextInput
                  label="Senha inicial"
                  type="password"
                  autoComplete="new-password"
                  error={errors.password?.message}
                  help={PASSWORD_HINT}
                  {...register("password", { validate: passwordRules })}
                />
              )}
              <SelectInput label="Perfil" options={roleOptions} {...register("role")} />
              {editing && (
                <>
                  <CheckboxInput label="Conta ativa" {...register("active")} />
                  <p className="text-xs text-sage">
                    Para inativar, cancele antes as reservas futuras da conta. É necessário manter um administrador ativo.
                  </p>
                </>
              )}
              <FormActions>{actions}</FormActions>
            </form>
          </PanelBody>
        )}
      </Panel>
    </>
  );
}
