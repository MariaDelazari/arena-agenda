import { CalendarOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { IconButton, SecondaryButton, TextButton } from "../../../components/buttons";
import { CheckboxInput, TextInput, TimeSelect } from "../../../components/inputs";
import { Panel, PanelBody, PanelHeading } from "../../../components/Panel";
import type { DateException } from "../../../types";
import { dateLabel } from "../../../utils/format";
import { formatTime, today } from "../../../utils/time";
import type { ExcecaoFormValues } from "../shared/interface";

interface DateExceptionsFormProps {
  exceptions: DateException[];
  busy: boolean;
  onSave: (values: ExcecaoFormValues) => void;
  onDelete: (exceptionId: string) => void;
}

export function DateExceptionsForm({ exceptions, busy, onSave, onDelete }: DateExceptionsFormProps) {
  const [pendingDelete, setPendingDelete] = useState<string>();
  const { register, handleSubmit, watch, reset } = useForm<ExcecaoFormValues>({
    defaultValues: { date: today(), closed: true, opens: 480, closes: 1080, reason: "" },
  });
  const minute = { valueAsNumber: true } as const;

  return (
    <Panel>
      <PanelHeading eyebrow="FERIADOS E DATAS ESPECIAIS" title="Exceção de funcionamento" icon={<CalendarOff size={20} />} />
      <form onSubmit={handleSubmit(onSave)}>
        <PanelBody>
          <TextInput label="Data" type="date" {...register("date", { required: true })} />
          <CheckboxInput label="Fechado neste dia" {...register("closed")} />
          {!watch("closed") && (
            <div className="flex items-center gap-[9px]">
              <TimeSelect aria-label="Abertura da exceção" {...register("opens", minute)} />
              <span className="text-[10px] text-[#8a987c]">até</span>
              <TimeSelect end aria-label="Fechamento da exceção" {...register("closes", minute)} />
            </div>
          )}
          <TextInput
            label="Motivo"
            optional
            maxLength={300}
            placeholder="Ex.: feriado municipal"
            help="A exceção substitui a semana padrão nesta data. Se já existir, será atualizada."
            {...register("reason")}
          />
          <SecondaryButton type="submit" full disabled={busy}>
            Salvar exceção
          </SecondaryButton>
          <div className="mt-1.5 border-t border-[#eef1e5] pt-3">
            {exceptions.map((exception) => (
              <div key={exception.id} className="flex items-center justify-between gap-2.5 border-b border-[#eef1e5] py-[13px] last:border-0">
                <button
                  type="button"
                  className="flex flex-col gap-1 text-left"
                  onClick={() =>
                    reset({
                      date: exception.date,
                      closed: exception.closed,
                      opens: exception.opens ?? 480,
                      closes: exception.closes ?? 1080,
                      reason: exception.reason,
                    })
                  }
                >
                  <strong className="text-[11px] font-[550]">{dateLabel(exception.date)}</strong>
                  <span className="text-[11px] text-[#667759]">
                    {exception.closed ? "Fechado" : `${formatTime(exception.opens!)}–${formatTime(exception.closes!)}`}
                  </span>
                  <small className="text-[11px] text-[#667759]">{exception.reason}</small>
                </button>
                {pendingDelete === exception.id ? (
                  <TextButton danger disabled={busy} onClick={() => onDelete(exception.id)}>
                    Confirmar exclusão
                  </TextButton>
                ) : (
                  <IconButton aria-label={`Excluir exceção ${exception.date}`} onClick={() => setPendingDelete(exception.id)}>
                    <Trash2 size={16} />
                  </IconButton>
                )}
              </div>
            ))}
            {!exceptions.length && <p className="text-xs text-sage">Nenhuma exceção cadastrada.</p>}
          </div>
        </PanelBody>
      </form>
    </Panel>
  );
}
