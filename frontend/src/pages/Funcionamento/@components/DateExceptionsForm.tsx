import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { IconButton, SecondaryButton, TextButton } from "../../../components/buttons";
import { CheckboxInput, TextInput, TimeSelect } from "../../../components/inputs";
import { Panel, PanelBody, PanelHeading } from "../../../components/Panel";
import type { DateException } from "../../../types";
import { formatDate, timeRange } from "../../../utils/format";
import { today } from "../../../utils/time";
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
      <PanelHeading title="Exceções por data" />
      <form onSubmit={handleSubmit(onSave)}>
        <PanelBody>
          <TextInput label="Data" type="date" {...register("date", { required: true })} />
          <CheckboxInput label="Fechado nesta data" {...register("closed")} />
          {!watch("closed") && (
            <div className="flex items-center gap-2">
              <TimeSelect aria-label="Abertura" {...register("opens", minute)} />
              <span className="text-muted">às</span>
              <TimeSelect end aria-label="Fechamento" {...register("closes", minute)} />
            </div>
          )}
          <TextInput
            label="Motivo"
            optional
            maxLength={300}
            placeholder="Ex.: feriado municipal"
            help="Substitui o horário da semana nesta data. Se já houver exceção, ela é atualizada."
            {...register("reason")}
          />
          <SecondaryButton type="submit" disabled={busy}>
            Salvar exceção
          </SecondaryButton>
        </PanelBody>
      </form>
      {exceptions.length ? (
        <ul className="border-t border-line">
          {exceptions.map((exception) => (
            <li key={exception.id} className="flex items-center justify-between gap-2 border-b border-line-soft px-4 py-2 last:border-0">
              <button
                type="button"
                className="text-left hover:underline"
                title="Carregar no formulário"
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
                <strong className="font-medium">{formatDate(exception.date)}</strong>{" "}
                <span className="text-muted">
                  {exception.closed ? "fechado" : timeRange(exception.opens!, exception.closes!)}
                  {exception.reason && ` — ${exception.reason}`}
                </span>
              </button>
              {pendingDelete === exception.id ? (
                <TextButton danger disabled={busy} onClick={() => onDelete(exception.id)}>
                  Confirmar exclusão
                </TextButton>
              ) : (
                <IconButton aria-label={`Excluir exceção de ${formatDate(exception.date)}`} onClick={() => setPendingDelete(exception.id)}>
                  <Trash2 size={16} />
                </IconButton>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-t border-line px-4 py-3 text-muted">Nenhuma exceção cadastrada.</p>
      )}
    </Panel>
  );
}
