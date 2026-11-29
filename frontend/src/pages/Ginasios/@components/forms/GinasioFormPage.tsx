import { Save, Warehouse } from "lucide-react";
import type { ReactNode } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { PrimaryButton, SecondaryButton } from "../../../../components/buttons";
import { ChoiceChip, SelectInput, SwitchInput, TagsInput, TextAreaInput, TextInput } from "../../../../components/inputs";
import { Loading } from "../../../../components/Loading";
import { PageHeader } from "../../../../components/PageHeader";
import { Panel } from "../../../../components/Panel";
import { durationLabel, plural } from "../../../../utils/format";
import {
  cancelLeadChoices,
  durationChoices,
  type GinasioFormValues,
  maxLeadDayChoices,
  minLeadChoices,
  resourceSuggestions,
  sportSuggestions,
} from "../../shared/interface";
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

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-4 border-b border-line-soft px-5 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <div>
        <h2>{title}</h2>
        <p className="mt-1 text-muted">{description}</p>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

export function GinasioFormPage({ title, subtitle, submitLabel, form, loadingPage = false, onCancel, onSubmit }: GinasioFormPageProps) {
  const { register, control, formState, watch } = form;
  const { errors, isSubmitting } = formState;
  const number = { valueAsNumber: true } as const;
  const durations = withCurrent(durationChoices, ...watch("durations").map(Number));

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
      <PageHeader icon={Warehouse} title={title} subtitle={subtitle} actions={actions} />
      <Panel>
        {loadingPage ? (
          <Loading />
        ) : (
          <form id="ginasio-form" onSubmit={onSubmit} noValidate>
            <Section title="Identificação" description="Como o ginásio aparece para quem vai reservar.">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <TextInput
                  label="Nome do ginásio"
                  placeholder="Ex.: Ginásio Municipal de Esportes"
                  error={errors.name?.message}
                  {...register("name", { required: "Informe o nome.", minLength: { value: 2, message: "Use ao menos 2 caracteres." } })}
                />
                <TextInput label="Capacidade" optional type="number" min={1} placeholder="Número de pessoas" {...register("capacity")} />
              </div>
              <TextInput
                label="Endereço"
                placeholder="Rua, número — bairro"
                error={errors.address?.message}
                {...register("address", { required: "Informe o endereço.", minLength: { value: 3, message: "Use ao menos 3 caracteres." } })}
              />
              <TextAreaInput label="Descrição" optional maxLength={2000} rows={3} placeholder="Tipo de piso, cobertura, observações" {...register("description")} />
            </Section>

            <Section title="Estrutura" description="Modalidades praticadas e equipamentos disponíveis no local.">
              <Controller
                control={control}
                name="sports"
                render={({ field }) => (
                  <TagsInput label="Modalidades" value={field.value} onChange={field.onChange} placeholder="Ex.: Futsal" suggestions={sportSuggestions} />
                )}
              />
              <Controller
                control={control}
                name="resources"
                render={({ field }) => (
                  <TagsInput label="Equipamentos" value={field.value} onChange={field.onChange} placeholder="Ex.: Vestiários" suggestions={resourceSuggestions} />
                )}
              />
            </Section>

            <Section title="Regras de agendamento" description="Definem como as reservas podem ser feitas. Mudanças que invalidem reservas futuras são impedidas.">
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 font-medium">Durações permitidas</legend>
                <div className="flex flex-wrap gap-2">
                  {durations.map((minutes) => (
                    <ChoiceChip key={minutes} value={minutes} {...register("durations", { validate: validarDuracoes })}>
                      {durationLabel(minutes)}
                    </ChoiceChip>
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
            </Section>

            <Section title="Situação" description="Ginásios inativos deixam de aparecer para reserva.">
              <SwitchInput label="Ginásio ativo" description="Disponível na agenda e para novas reservas." {...register("active")} />
            </Section>

            <div className="flex justify-end gap-2 px-5 py-4">{actions}</div>
          </form>
        )}
      </Panel>
    </>
  );
}
