import { BriefcaseBusiness } from "lucide-react";
import { FormProvider } from "react-hook-form";
import { FormPage } from "../../../../components/FormPage";
import { FormSection } from "../../../../components/FormSection";
import { PasswordInput, SelectInput, SwitchInput, TextInput } from "../../../../components/inputs";
import { PersonFields } from "../../../../components/PersonFields";
import { PASSWORD_HINT, passwordRules } from "../../../../utils/password";
import { useFuncionarioForm } from "./useFuncionarioForm";

interface FuncionarioFormPageProps {
  id?: string;
  title: string;
  subtitle: string;
}

export function FuncionarioFormPage({ id, title, subtitle }: FuncionarioFormPageProps) {
  const { form, groups, employee, editingSelf, loadingPage, handleCancel, onSubmit } = useFuncionarioForm(id);
  const { register, formState } = form;
  const editing = Boolean(id);

  return (
    <FormProvider {...form}>
      <FormPage
        icon={BriefcaseBusiness}
        title={title}
        subtitle={subtitle}
        formId="funcionario-form"
        submitLabel={editing ? "Salvar alterações" : "Cadastrar funcionário"}
        busy={formState.isSubmitting}
        loading={loadingPage}
        onCancel={handleCancel}
        onSubmit={onSubmit}
      >
        <FormSection title="Dados pessoais" description="Se o CPF já estiver cadastrado como cliente, o cadastro é reaproveitado.">
          <PersonFields emailRequired />
        </FormSection>
        <FormSection title="Acesso ao sistema" description="O grupo de permissão define o que o funcionário pode ver e fazer.">
          <SelectInput
            label="Grupo de permissão"
            disabled={editingSelf}
            help={editingSelf ? "Você não pode alterar o próprio grupo de permissão." : "Só aparecem os grupos com permissões que você também possui."}
            error={formState.errors.permissionGroupId?.message}
            options={[{ value: "", label: "Selecione" }, ...groups.map((group) => ({ value: group.id, label: group.active ? group.name : `${group.name} (inativo)` }))]}
            {...register("permissionGroupId", { required: "Escolha o grupo de permissão." })}
          />
          {editing ? (
            <p className="rounded-lg bg-page px-4 py-3 text-muted">
              Login: <strong className="text-ink">{employee?.login?.email ?? "sem acesso"}</strong>. A senha é alterada pelo próprio funcionário em Meu perfil.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Email de acesso" optional="se vazio, usa o email acima" type="email" {...register("email")} />
              <PasswordInput
                label="Senha inicial"
                autoComplete="new-password"
                error={formState.errors.password?.message}
                help={PASSWORD_HINT}
                {...register("password", { validate: passwordRules })}
              />
            </div>
          )}
        </FormSection>
        <FormSection title="Vínculo" description="Funcionários inativos perdem as permissões, mas o histórico é mantido.">
          <TextInput label="Data de admissão" optional type="date" className="sm:max-w-60" {...register("hiredOn")} />
          {editing && <SwitchInput label="Funcionário ativo" description="Desative quando a pessoa deixar a equipe." {...register("active")} />}
        </FormSection>
      </FormPage>
    </FormProvider>
  );
}
