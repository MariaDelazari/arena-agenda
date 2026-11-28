import { LockKeyhole, UserRound } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "../../components/buttons";
import { TextInput } from "../../components/inputs";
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
      <PageHeader eyebrow="MINHA CONTA" title="Seu perfil, sempre atualizado." subtitle="Cuide dos seus dados de contato e da segurança da conta." />
      <div className="grid items-start gap-[23px] xl:grid-cols-[1.3fr_1fr]">
        <Panel>
          <PanelHeading title="Dados pessoais" icon={<UserRound size={20} />} />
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
              <PrimaryButton type="submit" className="self-start" disabled={perfilForm.formState.isSubmitting}>
                {perfilForm.formState.isSubmitting ? "Salvando…" : "Salvar perfil"}
              </PrimaryButton>
            </PanelBody>
          </form>
        </Panel>
        <Panel>
          <PanelHeading title="Alterar senha" icon={<LockKeyhole size={20} />} />
          <form onSubmit={onSubmitSenha} noValidate>
            <PanelBody>
              <TextInput
                label="Senha atual"
                type="password"
                autoComplete="current-password"
                error={senhaErrors.currentPassword?.message}
                {...senhaForm.register("currentPassword", { required: "Informe a senha atual." })}
              />
              <TextInput
                label="Nova senha"
                type="password"
                autoComplete="new-password"
                error={senhaErrors.password?.message}
                help={`${PASSWORD_HINT} Após a alteração, todas as sessões serão encerradas.`}
                {...senhaForm.register("password", { validate: passwordRules })}
              />
              <SecondaryButton type="submit" className="self-start" disabled={senhaForm.formState.isSubmitting}>
                {senhaForm.formState.isSubmitting ? "Alterando…" : "Alterar senha"}
              </SecondaryButton>
            </PanelBody>
          </form>
        </Panel>
      </div>
    </>
  );
}
