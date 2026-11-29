import { HandHeart } from "lucide-react";
import { FormProvider } from "react-hook-form";
import { FormPage } from "../../../../components/FormPage";
import { FormSection } from "../../../../components/FormSection";
import { SwitchInput, TextAreaInput } from "../../../../components/inputs";
import { PersonFields } from "../../../../components/PersonFields";
import { usePatrocinadorForm } from "./usePatrocinadorForm";

interface PatrocinadorFormPageProps {
  id?: string;
  title: string;
  subtitle: string;
}

export function PatrocinadorFormPage({ id, title, subtitle }: PatrocinadorFormPageProps) {
  const { form, loadingPage, handleCancel, onSubmit } = usePatrocinadorForm(id);
  const { register, formState } = form;

  return (
    <FormProvider {...form}>
      <FormPage
        icon={HandHeart}
        title={title}
        subtitle={subtitle}
        formId="patrocinador-form"
        submitLabel={id ? "Salvar alterações" : "Cadastrar patrocinador"}
        busy={formState.isSubmitting}
        loading={loadingPage}
        onCancel={handleCancel}
        onSubmit={onSubmit}
      >
        <FormSection title="Dados do patrocinador" description="Empresa ou pessoa que apoia os ginásios e eventos.">
          <PersonFields />
        </FormSection>
        <FormSection title="Apoio" description="O que o patrocinador oferece, como uniformes, troféus ou manutenção.">
          <TextAreaInput label="Descrição do apoio" optional rows={4} maxLength={2000} placeholder="Ex.: uniformes do campeonato municipal de futsal" {...register("contribution")} />
          <SwitchInput label="Patrocínio ativo" description="Desative quando o apoio terminar." {...register("active")} />
        </FormSection>
      </FormPage>
    </FormProvider>
  );
}
