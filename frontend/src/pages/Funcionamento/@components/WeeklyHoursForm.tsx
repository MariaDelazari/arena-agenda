import { Clock3, Plus, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { IconButton, PrimaryButton, TextButton } from "../../../components/buttons";
import { TimeSelect } from "../../../components/inputs";
import { Panel, PanelFooter, PanelHeading } from "../../../components/Panel";
import type { WeeklyHour } from "../../../types";
import { weekdays } from "../../../utils/format";
import { type HorariosFormValues, SEMANA } from "../shared/interface";

interface WeeklyHoursFormProps {
  hours: WeeklyHour[];
  busy: boolean;
  onSave: (hours: WeeklyHour[]) => void;
}

export function WeeklyHoursForm({ hours, busy, onSave }: WeeklyHoursFormProps) {
  const { control, register, handleSubmit, reset } = useForm<HorariosFormValues>({ defaultValues: { hours } });
  const { fields, append, remove } = useFieldArray({ control, name: "hours" });
  const minute = { valueAsNumber: true } as const;

  useEffect(() => reset({ hours }), [hours, reset]);

  return (
    <Panel>
      <form onSubmit={handleSubmit((values) => onSave(values.hours))}>
        <PanelHeading eyebrow="SEMANA PADRÃO" title="Horários de funcionamento" icon={<Clock3 size={20} />} />
        <div className="px-5 py-2.5 md:px-6">
          {SEMANA.map((day) => {
            const periods = fields.map((field, index) => ({ field, index })).filter(({ field }) => field.weekday === day);
            return (
              <div key={day} className="flex justify-between gap-3 border-b border-[#edf1e5] py-[17px] last:border-0 max-sm:flex-col">
                <strong className="min-w-[88px] pt-2.5 text-[11px] font-medium max-sm:pt-0">{weekdays[day]}</strong>
                <div className="flex flex-1 flex-col items-end gap-2 max-sm:items-start">
                  {periods.map(({ field, index }) => (
                    <div key={field.id} className="flex items-center gap-[9px]">
                      <TimeSelect aria-label={`Abertura ${weekdays[day]}`} {...register(`hours.${index}.opens`, minute)} />
                      <span className="text-[10px] text-[#8a987c]">até</span>
                      <TimeSelect end aria-label={`Fechamento ${weekdays[day]}`} {...register(`hours.${index}.closes`, minute)} />
                      <IconButton aria-label={`Remover período ${weekdays[day]}`} onClick={() => remove(index)}>
                        <Trash2 size={16} />
                      </IconButton>
                    </div>
                  ))}
                  {!periods.length && <span className="pt-2.5 text-[11px] text-[#667759]">Fechado</span>}
                  <TextButton
                    className="text-[10px]"
                    disabled={periods.length >= 5}
                    onClick={() => append({ weekday: day, opens: 480, closes: 1080 })}
                  >
                    <Plus size={14} />
                    Período
                  </TextButton>
                </div>
              </div>
            );
          })}
        </div>
        <PanelFooter>
          <p className="max-w-[300px] text-xs text-sage">Use vários períodos para incluir pausas. Reservas futuras são preservadas.</p>
          <PrimaryButton type="submit" disabled={busy}>
            {busy ? "Salvando…" : "Salvar semana"}
          </PrimaryButton>
        </PanelFooter>
      </form>
    </Panel>
  );
}
