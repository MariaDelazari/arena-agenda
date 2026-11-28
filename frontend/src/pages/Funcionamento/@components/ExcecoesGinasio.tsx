import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Badge } from "../../../components/Badge";
import { PrimaryButton, SecondaryButton, TextButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { TimeSelect } from "../../../components/inputs";
import { Panel, PanelBody, PanelHeading } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import type { DateException } from "../../../types";
import { formatDate, formatWeekday, timeRange } from "../../../utils/format";
import { addDays, today } from "../../../utils/time";
import type { ExcecaoFormValues } from "../shared/interface";

interface ExcecoesGinasioProps {
  exceptions: DateException[];
  busy: boolean;
  onSave: (values: ExcecaoFormValues) => Promise<boolean>;
  onDelete: (exceptionId: string) => void;
}

const defaults = (): ExcecaoFormValues => ({ date: addDays(today(), 1), closed: true, opens: 480, closes: 1080, reason: "" });

export function ExcecoesGinasio({ exceptions, busy, onSave, onDelete }: ExcecoesGinasioProps) {
  const [pendingDelete, setPendingDelete] = useState<string>();
  const { register, handleSubmit, watch, reset, setValue } = useForm<ExcecaoFormValues>({ defaultValues: defaults() });
  const minute = { valueAsNumber: true } as const;
  const closed = watch("closed");
  const upcoming = exceptions.filter((exception) => exception.date >= today()).sort((a, b) => a.date.localeCompare(b.date));

  const submit = handleSubmit(async (values) => {
    if (await onSave(values)) reset(defaults());
  });

  return (
    <Panel>
      <PanelHeading title="Exceções e feriados" />
      <PanelBody>
        <p className="text-muted">
          Em uma exceção o ginásio fica fechado ou abre em um horário especial, no lugar da jornada semanal. Reservas já feitas impedem
          exceções incompatíveis.
        </p>
        <form onSubmit={submit} className="grid items-end gap-3 md:grid-cols-[170px_190px_auto_minmax(0,1fr)_auto]">
          <label>
            Data
            <input type="date" min={today()} {...register("date", { required: true })} />
          </label>
          <label>
            Situação
            <select value={closed ? "closed" : "special"} onChange={(event) => setValue("closed", event.target.value === "closed")}>
              <option value="closed">Fechado o dia todo</option>
              <option value="special">Horário especial</option>
            </select>
          </label>
          {closed ? (
            <span className="hidden md:block" />
          ) : (
            <div className="flex items-center gap-2">
              <TimeSelect aria-label="Abertura" {...register("opens", minute)} />
              <span className="text-muted">às</span>
              <TimeSelect end aria-label="Fechamento" {...register("closes", minute)} />
            </div>
          )}
          <label>
            Motivo
            <input maxLength={300} placeholder="Ex.: feriado municipal" {...register("reason")} />
          </label>
          <PrimaryButton type="submit" disabled={busy}>
            <Plus size={16} />
            Adicionar
          </PrimaryButton>
        </form>
      </PanelBody>
      {upcoming.length ? (
        <Table
          rows={upcoming}
          rowKey={(exception) => exception.id}
          columns={[
            { title: "Data", render: (exception) => <strong className="font-semibold">{formatDate(exception.date)}</strong>, className: "whitespace-nowrap" },
            { title: "Dia", render: (exception) => <span className="inline-block first-letter:uppercase">{formatWeekday(exception.date)}</span>, className: "max-md:hidden" },
            {
              title: "Situação",
              render: (exception) =>
                exception.closed ? <Badge tone="warning">Fechado</Badge> : <Badge tone="info">{timeRange(exception.opens!, exception.closes!)}</Badge>,
            },
            { title: "Motivo", render: (exception) => exception.reason || <span className="text-muted">—</span> },
            {
              title: <span className="sr-only">Ações</span>,
              className: "w-px text-right whitespace-nowrap",
              render: (exception) =>
                pendingDelete === exception.id ? (
                  <TextButton danger disabled={busy} onClick={() => onDelete(exception.id)}>
                    Confirmar exclusão
                  </TextButton>
                ) : (
                  <SecondaryButton small onClick={() => setPendingDelete(exception.id)}>
                    <Trash2 size={14} />
                    Excluir
                  </SecondaryButton>
                ),
            },
          ]}
        />
      ) : (
        <div className="border-t border-line-soft">
          <Empty title="Nenhuma exceção cadastrada." description="Cadastre feriados e datas com horário especial." />
        </div>
      )}
    </Panel>
  );
}
