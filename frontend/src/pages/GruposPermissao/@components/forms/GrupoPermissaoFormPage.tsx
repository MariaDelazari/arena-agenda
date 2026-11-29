import { ShieldCheck } from "lucide-react";
import { Controller } from "react-hook-form";
import { FormPage } from "../../../../components/FormPage";
import { FormSection } from "../../../../components/FormSection";
import { SwitchInput, TextAreaInput, TextInput } from "../../../../components/inputs";
import { PermissionsField } from "./PermissionsField";
import { useGrupoPermissaoForm } from "./useGrupoPermissaoForm";

interface GrupoPermissaoFormPageProps {
  id?: string;
  title: string;
  subtitle: string;
}

export function GrupoPermissaoFormPage({ id, title, subtitle }: GrupoPermissaoFormPageProps) {
  const { form, catalog, loadingPage, handleCancel, onSubmit } = useGrupoPermissaoForm(id);
  const { register, control, formState } = form;

  return (
    <FormPage
      icon={ShieldCheck}
      title={title}
      subtitle={subtitle}
      formId="grupo-form"
      submitLabel={id ? "Salvar alterações" : "Cadastrar grupo"}
      busy={formState.isSubmitting}
      loading={loadingPage}
      onCancel={handleCancel}
      onSubmit={onSubmit}
    >
      <FormSection title="Identificação" description="Nome do perfil de acesso, como Recepção ou Coordenação de esportes.">
        <TextInput
          label="Nome do grupo"
          placeholder="Ex.: Recepção"
          error={formState.errors.name?.message}
          {...register("name", { required: "Informe o nome.", minLength: { value: 2, message: "Use ao menos 2 caracteres." } })}
        />
        <TextAreaInput label="Descrição" optional rows={2} maxLength={255} {...register("description")} />
        <SwitchInput label="Grupo ativo" description="Funcionários de grupos inativos ficam sem permissões." {...register("active")} />
      </FormSection>
      <FormSection title="Permissões" description="Marque o que os funcionários deste grupo podem fazer. Todos podem consultar a agenda e reservar.">
        <Controller
          control={control}
          name="permissions"
          rules={{ validate: (value) => value.length > 0 || "Selecione ao menos uma permissão." }}
          render={({ field, fieldState }) => (
            <>
              <PermissionsField catalog={catalog} value={field.value} onChange={field.onChange} />
              {fieldState.error && <span className="text-xs text-danger">{fieldState.error.message}</span>}
            </>
          )}
        />
      </FormSection>
    </FormPage>
  );
}
