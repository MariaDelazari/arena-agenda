import { Plus, Trash2 } from "lucide-react";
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
        <PanelHeading title="Horários da semana" />
        <div className="relative overflow-x-auto">
          <table className="w-full border-collapse">
            <tbody>
              {SEMANA.map((day) => {
                const periods = fields.map((field, index) => ({ field, index })).filter(({ field }) => field.weekday === day);
                return (
                  <tr key={day} className="border-b border-line-soft align-top last:border-0">
                    <th className="px-3 py-3 text-left font-medium sm:w-36 sm:px-4">{weekdays[day]}</th>
                    <td className="px-3 py-2 sm:px-4">
                      <div className="flex flex-col gap-2">
                        {periods.map(({ field, index }) => (
                          <div key={field.id} className="flex items-center gap-2">
                            <TimeSelect aria-label={`Abertura ${weekdays[day]}`} {...register(`hours.${index}.opens`, minute)} />
                            <span className="text-muted">às</span>
                            <TimeSelect end aria-label={`Fechamento ${weekdays[day]}`} {...register(`hours.${index}.closes`, minute)} />
                            <IconButton aria-label={`Remover período de ${weekdays[day]}`} onClick={() => remove(index)}>
                              <Trash2 size={16} />
                            </IconButton>
                          </div>
                        ))}
                        {!periods.length && <span className="py-1.5 text-muted">Fechado</span>}
                      </div>
                    </td>
                    <td className="w-px px-3 py-3 text-right whitespace-nowrap sm:px-4">
                      <TextButton disabled={periods.length >= 5} onClick={() => append({ weekday: day, opens: 480, closes: 1080 })}>
                        <Plus size={14} />
                        Período
                      </TextButton>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <PanelFooter>
          <span className="text-muted">Use mais de um período no dia para incluir intervalos.</span>
          <PrimaryButton type="submit" disabled={busy}>
            {busy ? "Salvando…" : "Salvar horários"}
          </PrimaryButton>
        </PanelFooter>
      </form>
    </Panel>
  );
}
