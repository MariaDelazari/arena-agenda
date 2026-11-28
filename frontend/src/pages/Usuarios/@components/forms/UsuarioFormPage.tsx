import { Save } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { PrimaryButton, SecondaryButton } from "../../../../components/buttons";
import { FormActions } from "../../../../components/FormActions";
import { CheckboxInput, SelectInput, TextInput } from "../../../../components/inputs";
import { Loading } from "../../../../components/Loading";
import { PageHeader } from "../../../../components/PageHeader";
import { Panel, PanelBody } from "../../../../components/Panel";
import type { User } from "../../../../types";
import { roleOptions, type UsuarioFormValues } from "../../shared/interface";

interface UsuarioFormPageProps {
  form: UseFormReturn<UsuarioFormValues>;
  user?: User;
  loadingPage: boolean;
  onCancel: () => void;
  onSubmit: () => void;
}

export function UsuarioFormPage({ form, user, loadingPage, onCancel, onSubmit }: UsuarioFormPageProps) {
  const { register, formState } = form;

  const actions = (
    <>
      <SecondaryButton onClick={onCancel}>Cancelar</SecondaryButton>
      <PrimaryButton type="submit" form="usuario-form" disabled={formState.isSubmitting || loadingPage}>
        <Save size={16} />
        {formState.isSubmitting ? "Salvando…" : "Salvar alterações"}
      </PrimaryButton>
    </>
  );

  return (
    <>
      <PageHeader eyebrow="ADMINISTRAÇÃO / PESSOAS" title="Gerenciar acesso" subtitle="Defina o perfil e a situação da conta." actions={actions} />
      <Panel className="max-w-2xl">
        {loadingPage || !user ? (
          <Loading />
        ) : (
          <PanelBody>
            <form id="usuario-form" onSubmit={onSubmit} className="flex flex-col gap-[18px]">
              <div className="grid gap-[17px] sm:grid-cols-2">
                <TextInput label="Nome" value={user.name} disabled />
                <TextInput label="Email" value={user.email} disabled />
              </div>
              <SelectInput label="Perfil" options={roleOptions} {...register("role")} />
              <CheckboxInput label="Conta ativa" {...register("active")} />
              <p className="text-xs text-sage">
                A inativação exige cancelar as reservas futuras da conta. É necessário manter um administrador ativo.
              </p>
              <FormActions>{actions}</FormActions>
            </form>
          </PanelBody>
        )}
      </Panel>
    </>
  );
}
