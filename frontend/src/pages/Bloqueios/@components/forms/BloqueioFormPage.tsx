import { Save } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { PrimaryButton, SecondaryButton } from "../../../../components/buttons";
import { FormActions } from "../../../../components/FormActions";
import { SelectInput, TextAreaInput, TextInput, TimeSelect } from "../../../../components/inputs";
import { Loading } from "../../../../components/Loading";
import { PageHeader } from "../../../../components/PageHeader";
import { Panel, PanelBody } from "../../../../components/Panel";
import type { Gym } from "../../../../types";
import type { BloqueioFormValues } from "../../shared/interface";

interface BloqueioFormPageProps {
  title: string;
  submitLabel: string;
  form: UseFormReturn<BloqueioFormValues>;
  gyms: Gym[];
  loadingPage: boolean;
  onCancel: () => void;
  onSubmit: () => void;
}

export function BloqueioFormPage({ title, submitLabel, form, gyms, loadingPage, onCancel, onSubmit }: BloqueioFormPageProps) {
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  const minute = { valueAsNumber: true } as const;

  const actions = (
    <>
      <SecondaryButton onClick={onCancel}>Cancelar</SecondaryButton>
      <PrimaryButton type="submit" form="bloqueio-form" disabled={isSubmitting || loadingPage}>
        <Save size={16} />
        {isSubmitting ? "Salvando…" : submitLabel}
      </PrimaryButton>
    </>
  );

  return (
    <>
      <PageHeader
        eyebrow="ADMINISTRAÇÃO / DISPONIBILIDADE"
        title={title}
        subtitle="Um bloqueio não pode sobrepor reservas existentes. Cancele ou remarque essas reservas antes."
        actions={actions}
      />
      <Panel className="max-w-2xl">
        {loadingPage ? (
          <Loading />
        ) : (
          <PanelBody>
            <form id="bloqueio-form" onSubmit={onSubmit} noValidate className="flex flex-col gap-[18px]">
              <SelectInput
                label="Ginásio"
                error={errors.gymId?.message}
                options={gyms.map((gym) => ({ value: gym.id, label: gym.name }))}
                {...register("gymId", { required: "Selecione um ginásio." })}
              />
              <TextInput label="Data" type="date" error={errors.date?.message} {...register("date", { required: "Informe a data." })} />
              <div className="grid gap-[17px] sm:grid-cols-2">
                <label>
                  Início
                  <TimeSelect className="!w-full" aria-label="Início do bloqueio" {...register("starts", minute)} />
                </label>
                <label>
                  Término
                  <TimeSelect
                    end
                    className="!w-full"
                    aria-label="Término do bloqueio"
                    {...register("ends", {
                      ...minute,
                      validate: (ends, values) => ends > values.starts || "O término deve ser depois do início.",
                    })}
                  />
                  {errors.ends && <span className="text-xs font-medium text-[#b42318]">{errors.ends.message}</span>}
                </label>
              </div>
              <TextInput
                label="Motivo ou evento"
                placeholder="Ex.: manutenção do piso"
                error={errors.title?.message}
                {...register("title", { required: "Informe o motivo.", minLength: { value: 2, message: "Use ao menos 2 caracteres." } })}
              />
              <TextAreaInput label="Observações" optional maxLength={1000} {...register("notes")} />
              <FormActions>{actions}</FormActions>
            </form>
          </PanelBody>
        )}
      </Panel>
    </>
  );
}
