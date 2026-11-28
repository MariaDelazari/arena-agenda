import type { UseFormReturn } from "react-hook-form";
import { TextAreaInput, TextInput } from "../../../components/inputs";
import { formatDate, formatWeekday, timeRange } from "../../../utils/format";
import type { ReservaFormValues } from "../shared/interface";

interface ReservationSummaryProps {
  starts: number;
  duration: number;
  date: string;
  gymName: string;
  form: UseFormReturn<ReservaFormValues>;
}

export function ReservationSummary({ starts, duration, date, gymName, form }: ReservationSummaryProps) {
  const { register, formState } = form;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded border border-primary/30 bg-primary-soft px-4 py-3">
        <strong className="block text-base">{timeRange(starts, starts + duration)}</strong>
        <span className="text-muted">
          {formatWeekday(date)}, {formatDate(date)} — {gymName}
        </span>
      </div>
      <TextInput
        label="Atividade"
        placeholder="Ex.: treino de basquete"
        error={formState.errors.title?.message}
        {...register("title", {
          required: "Informe a atividade.",
          minLength: { value: 2, message: "Use ao menos 2 caracteres." },
          maxLength: { value: 120, message: "Use até 120 caracteres." },
        })}
      />
      <TextAreaInput label="Observações" optional maxLength={1000} {...register("notes")} />
    </div>
  );
}
