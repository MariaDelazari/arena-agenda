import { Check } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { TextAreaInput, TextInput } from "../../../components/inputs";
import { dateLabel, timeRange } from "../../../utils/format";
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
    <div className="flex flex-col gap-[18px] px-5 pb-[22px] md:px-[27px]">
      <div className="flex items-center gap-[15px] rounded-[11px] border border-[#e1eacf] bg-moss p-5">
        <span className="flex size-[39px] items-center justify-center rounded-full bg-[#e0eccd] text-[#789953]">
          <Check />
        </span>
        <div>
          <span className="mb-[5px] block text-[8px] font-[650] tracking-[1.5px] text-[#65765b]">SEU HORÁRIO</span>
          <h3 className="text-[21px]">{timeRange(starts, starts + duration)}</h3>
          <p className="mt-[5px] text-[11px] text-[#899975]">
            {dateLabel(date, { weekday: "long" })} · {gymName}
          </p>
        </div>
      </div>
      <TextInput
        label="Atividade ou nome da reserva"
        placeholder="Ex.: treino de basquete"
        error={formState.errors.title?.message}
        {...register("title", {
          required: "Informe a atividade.",
          minLength: { value: 2, message: "Use ao menos 2 caracteres." },
          maxLength: { value: 120, message: "Use até 120 caracteres." },
        })}
      />
      <TextAreaInput
        label="Observações"
        optional
        maxLength={1000}
        placeholder="Informações úteis para a organização"
        help="A reserva será confirmada após a validação final de disponibilidade."
        {...register("notes")}
      />
    </div>
  );
}
