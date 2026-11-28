import type { UseFormReturn } from "react-hook-form";
import { PrimaryButton, SecondaryButton } from "../../../../components/buttons";
import { FormActions } from "../../../../components/FormActions";
import { CheckboxInput, SelectInput, TextAreaInput, TextInput } from "../../../../components/inputs";
import { Loading } from "../../../../components/Loading";
import { PageHeader } from "../../../../components/PageHeader";
import { Panel, PanelBody, PanelHeading } from "../../../../components/Panel";
import { durationLabel, plural } from "../../../../utils/format";
import { cancelLeadChoices, durationChoices, type GinasioFormValues, maxLeadDayChoices, minLeadChoices } from "../../shared/interface";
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

const withCurrent = (choices: number[], ...current: number[]) => [...new Set([...choices, ...current])].sort((a, b) => a - b);

function leadLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} minutos`;
  if (minutes % 1440 === 0) return plural(minutes / 1440, "dia", "dias");
  if (minutes % 60 === 0) return plural(minutes / 60, "hora", "horas");
  return durationLabel(minutes);
}

export function GinasioFormPage({ title, subtitle, submitLabel, form, loadingPage = false, onCancel, onSubmit }: GinasioFormPageProps) {
  const { register, formState, watch } = form;
  const { errors, isSubmitting } = formState;
  const number = { valueAsNumber: true } as const;
  const durations = withCurrent(durationChoices, ...watch("durations").map(Number));

  if (loadingPage) {
    return (
      <>
        <PageHeader title={title} subtitle={subtitle} />
        <Panel>
          <Loading />
        </Panel>
      </>
    );
  }

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <form id="ginasio-form" onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <Panel>
          <PanelHeading title="Dados do ginásio" />
          <PanelBody>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                label="Nome do ginásio"
                error={errors.name?.message}
                {...register("name", { required: "Informe o nome.", minLength: { value: 2, message: "Use ao menos 2 caracteres." } })}
              />
              <TextInput label="Capacidade" optional type="number" min={1} placeholder="Número de pessoas" {...register("capacity")} />
              <TextInput
                className="sm:col-span-2"
                label="Endereço ou localização"
                error={errors.address?.message}
                {...register("address", { required: "Informe o endereço.", minLength: { value: 3, message: "Use ao menos 3 caracteres." } })}
              />
              <TextAreaInput className="sm:col-span-2" label="Descrição" optional maxLength={2000} rows={3} {...register("description")} />
              <TextInput label="Modalidades" optional="separadas por vírgulas" placeholder="Basquete, vôlei, futsal" {...register("sports")} />
              <TextInput label="Equipamentos" optional="separados por vírgulas" placeholder="Vestiários, arquibancada" {...register("resources")} />
            </div>
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeading title="Regras de agendamento" />
          <PanelBody>
            <p className="text-muted">Definem como as reservas podem ser feitas. Alterações que invalidem reservas futuras são impedidas.</p>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-medium">Durações permitidas</legend>
              <div className="flex flex-wrap gap-2">
                {durations.map((minutes) => (
                  <label
                    key={minutes}
                    className="cursor-pointer flex-row rounded-full border border-line px-4 py-1.5 font-medium text-ink select-none hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
                  >
                    <input type="checkbox" value={minutes} className="sr-only" {...register("durations", { validate: validarDuracoes })} />
                    {durationLabel(minutes)}
                  </label>
                ))}
              </div>
              {errors.durations && <span className="text-xs text-danger">{errors.durations.message}</span>}
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-3">
              <SelectInput
                label="Antecedência mínima"
                help="Tempo mínimo entre a reserva e o início."
                options={withCurrent(minLeadChoices, watch("minLeadMinutes")).map((value) => ({ value, label: value === 0 ? "Sem antecedência" : leadLabel(value) }))}
                {...register("minLeadMinutes", number)}
              />
              <SelectInput
                label="Reservar com até"
                help="Quanto tempo à frente a agenda fica aberta."
                options={withCurrent(maxLeadDayChoices, watch("maxLeadDays")).map((value) => ({ value, label: `${value} dias à frente` }))}
                {...register("maxLeadDays", number)}
              />
              <SelectInput
                label="Cancelar ou remarcar até"
                help="Prazo antes do início para o usuário alterar."
                options={withCurrent(cancelLeadChoices, watch("cancelLeadMinutes")).map((value) => ({ value, label: value === 0 ? "O início da reserva" : `${leadLabel(value)} antes` }))}
                {...register("cancelLeadMinutes", number)}
              />
            </div>
            <CheckboxInput label="Ginásio ativo e disponível para reservas" {...register("active")} />
            <FormActions>
              <SecondaryButton onClick={onCancel}>Cancelar</SecondaryButton>
              <PrimaryButton type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Salvando…" : submitLabel}
              </PrimaryButton>
            </FormActions>
          </PanelBody>
        </Panel>
      </form>
    </>
  );
}
