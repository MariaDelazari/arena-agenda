import { Save } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { PrimaryButton, SecondaryButton } from "../../../../components/buttons";
import { FormActions } from "../../../../components/FormActions";
import { CheckboxInput, TextAreaInput, TextInput } from "../../../../components/inputs";
import { Loading } from "../../../../components/Loading";
import { PageHeader } from "../../../../components/PageHeader";
import { Panel, PanelBody } from "../../../../components/Panel";
import type { GinasioFormValues } from "../../shared/interface";
import { validarDuracoes } from "./useGinasioForm";

interface GinasioFormPageProps {
  title: string;
  subtitle: string;
  submitLabel: string;
  form: UseFormReturn<GinasioFormValues>;
  loadingPage?: boolean;
  onCancel: () => void;
  onSubmit: () => void;
}

export function GinasioFormPage({ title, subtitle, submitLabel, form, loadingPage = false, onCancel, onSubmit }: GinasioFormPageProps) {
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  const number = { valueAsNumber: true, required: "Informe um valor." } as const;

  const actions = (
    <>
      <SecondaryButton onClick={onCancel}>Cancelar</SecondaryButton>
      <PrimaryButton type="submit" form="ginasio-form" disabled={isSubmitting || loadingPage}>
        <Save size={16} />
        {isSubmitting ? "Salvando…" : submitLabel}
      </PrimaryButton>
    </>
  );

  return (
    <>
      <PageHeader eyebrow="ESPAÇOS ESPORTIVOS" title={title} subtitle={subtitle} actions={actions} />
      <Panel>
        {loadingPage ? (
          <Loading />
        ) : (
          <PanelBody>
            <form id="ginasio-form" onSubmit={onSubmit} noValidate>
              <div className="grid gap-[17px] sm:grid-cols-2">
                <TextInput
                  label="Nome do ginásio"
                  error={errors.name?.message}
                  {...register("name", { required: "Informe o nome.", minLength: { value: 2, message: "Use ao menos 2 caracteres." } })}
                />
                <TextInput label="Capacidade" optional type="number" min={1} {...register("capacity")} />
                <TextInput
                  className="sm:col-span-2"
                  label="Endereço ou localização"
                  error={errors.address?.message}
                  {...register("address", { required: "Informe o endereço.", minLength: { value: 3, message: "Use ao menos 3 caracteres." } })}
                />
                <TextAreaInput className="sm:col-span-2" label="Descrição" optional maxLength={2000} {...register("description")} />
                <TextInput label="Modalidades" optional="separadas por vírgulas" placeholder="Basquete, vôlei, futsal" {...register("sports")} />
                <TextInput label="Equipamentos" optional placeholder="Vestiários, arquibancada" {...register("resources")} />
              </div>
              <h3 className="mt-6 mb-[17px] text-sm">Política de agendamento</h3>
              <div className="grid gap-[17px] sm:grid-cols-2">
                <TextInput
                  label="Durações permitidas, em minutos"
                  error={errors.durations?.message}
                  {...register("durations", { validate: validarDuracoes })}
                />
                <TextInput label="Antecedência mínima, em minutos" help="1440 minutos = 1 dia." type="number" min={0} {...register("minLeadMinutes", number)} />
                <TextInput label="Antecedência máxima, em dias" type="number" min={1} max={365} {...register("maxLeadDays", number)} />
                <TextInput label="Antecedência para cancelar, em minutos" type="number" min={0} {...register("cancelLeadMinutes", number)} />
                <CheckboxInput label="Ginásio ativo" {...register("active")} />
              </div>
              <p className="mt-2 text-xs text-sage">Inativação e políticas incompatíveis serão impedidas se houver reservas futuras.</p>
              <FormActions>{actions}</FormActions>
            </form>
          </PanelBody>
        )}
      </Panel>
    </>
  );
}
