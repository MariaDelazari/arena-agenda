import { UserRound } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "../../components/buttons";
import { PasswordInput, TextInput } from "../../components/inputs";
import { PageHeader } from "../../components/PageHeader";
import { Panel, PanelBody, PanelHeading } from "../../components/Panel";
import { PASSWORD_HINT, passwordRules } from "../../utils/password";
import { usePerfil } from "./usePerfil";

export function Perfil() {
  const { user, perfilForm, senhaForm, onSubmitPerfil, onSubmitSenha } = usePerfil();
  const perfilErrors = perfilForm.formState.errors;
  const senhaErrors = senhaForm.formState.errors;

  return (
    <>
      <PageHeader icon={UserRound} title="Meu perfil" subtitle="Dados de contato e senha da sua conta." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHeading title="Dados pessoais" />
          <form onSubmit={onSubmitPerfil} noValidate>
            <PanelBody>
              <TextInput
                label="Nome"
                autoComplete="name"
                error={perfilErrors.name?.message}
                {...perfilForm.register("name", { required: "Informe seu nome.", minLength: { value: 2, message: "Use ao menos 2 caracteres." } })}
              />
              <TextInput label="Email" type="email" value={user.email} disabled />
              <TextInput label="Telefone" optional type="tel" autoComplete="tel" maxLength={30} {...perfilForm.register("phone")} />
              <PrimaryButton type="submit" className="self-end" disabled={perfilForm.formState.isSubmitting}>
                {perfilForm.formState.isSubmitting ? "Salvando…" : "Salvar perfil"}
              </PrimaryButton>
            </PanelBody>
          </form>
        </Panel>
        <Panel>
          <PanelHeading title="Alterar senha" />
          <form onSubmit={onSubmitSenha} noValidate>
            <PanelBody>
              <PasswordInput
                label="Senha atual"
                autoComplete="current-password"
                error={senhaErrors.currentPassword?.message}
                {...senhaForm.register("currentPassword", { required: "Informe a senha atual." })}
              />
              <PasswordInput
                label="Nova senha"
                autoComplete="new-password"
                error={senhaErrors.password?.message}
                help={`${PASSWORD_HINT} Após a alteração, todas as sessões serão encerradas.`}
                {...senhaForm.register("password", { validate: passwordRules })}
              />
              <SecondaryButton type="submit" className="self-end" disabled={senhaForm.formState.isSubmitting}>
                {senhaForm.formState.isSubmitting ? "Alterando…" : "Alterar senha"}
              </SecondaryButton>
            </PanelBody>
          </form>
        </Panel>
      </div>
    </>
  );
}
