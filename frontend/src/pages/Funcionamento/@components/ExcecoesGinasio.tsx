import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Badge } from "../../../components/Badge";
import { PrimaryButton, SecondaryButton, TextButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { TimeSelect } from "../../../components/inputs";
import { Panel, PanelBody, PanelHeading } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import type { DateException, Reservation } from "../../../types";
import { formatDate, formatWeekday, timeRange } from "../../../utils/format";
import { addDays, today } from "../../../utils/time";
import { type ExcecaoFormValues, type ExcecaoTipo, excecaoTipos } from "../shared/interface";

interface ExcecoesGinasioProps {
  exceptions: DateException[];
  blocks: Reservation[];
  busy: boolean;
  onSave: (values: ExcecaoFormValues) => Promise<boolean>;
  onDeleteException: (exceptionId: string) => void;
  onReleaseBlock: (blockId: string) => void;
}

interface Linha {
  id: string;
  date: string;
  tipo: ExcecaoTipo;
  range: string;
  reason: string;
  remove: () => void;
}

const tipoBadge = {
  closed: { tone: "warning", label: "Fechado" },
  special: { tone: "info", label: "Horário especial" },
  block: { tone: "muted", label: "Bloqueio" },
} as const;

const defaults = (): ExcecaoFormValues => ({ date: addDays(today(), 1), tipo: "closed", opens: 480, closes: 1080, reason: "" });

export function ExcecoesGinasio({ exceptions, blocks, busy, onSave, onDeleteException, onReleaseBlock }: ExcecoesGinasioProps) {
  const [pendingDelete, setPendingDelete] = useState<string>();
  const { register, handleSubmit, watch, reset } = useForm<ExcecaoFormValues>({ defaultValues: defaults() });
  const minute = { valueAsNumber: true } as const;
  const tipo = watch("tipo");

  const linhas: Linha[] = [
    ...exceptions
      .filter((exception) => exception.date >= today())
      .map((exception) => ({
        id: exception.id,
        date: exception.date,
        tipo: exception.closed ? ("closed" as const) : ("special" as const),
        range: exception.closed ? "Dia todo" : timeRange(exception.opens!, exception.closes!),
        reason: exception.reason,
        remove: () => onDeleteException(exception.id),
      })),
    ...blocks.map((block) => ({
      id: block.id,
      date: block.date,
      tipo: "block" as const,
      range: timeRange(block.starts, block.ends),
      reason: block.title,
      remove: () => onReleaseBlock(block.id),
    })),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.range.localeCompare(b.range));

  const submit = handleSubmit(async (values) => {
    if (await onSave(values)) reset(defaults());
  });

  return (
    <Panel>
      <PanelHeading title="Exceções e bloqueios" />
      <PanelBody>
        <p className="text-muted">
          Feche o ginásio em uma data, defina um horário especial ou bloqueie uma faixa de horário (manutenção, evento). Isso vale no lugar da
          jornada semanal, e reservas já feitas impedem mudanças incompatíveis.
        </p>
        <form onSubmit={submit} className="grid items-end gap-3 md:grid-cols-[170px_200px_auto_minmax(0,1fr)_auto]">
          <label>
            Data
            <input type="date" min={today()} {...register("date", { required: true })} />
          </label>
          <label>
            Situação
            <select {...register("tipo")}>
              {excecaoTipos.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {tipo === "closed" ? (
            <span className="hidden md:block" />
          ) : (
            <div className="flex items-center gap-2">
              <TimeSelect aria-label={tipo === "block" ? "Início do bloqueio" : "Abertura"} {...register("opens", minute)} />
              <span className="text-muted">às</span>
              <TimeSelect end aria-label={tipo === "block" ? "Fim do bloqueio" : "Fechamento"} {...register("closes", minute)} />
            </div>
          )}
          <label>
            Motivo
            <input maxLength={120} placeholder={tipo === "block" ? "Ex.: manutenção do piso" : "Ex.: feriado municipal"} {...register("reason")} />
          </label>
          <PrimaryButton type="submit" disabled={busy}>
            <Plus size={16} />
            Adicionar
          </PrimaryButton>
        </form>
      </PanelBody>
      {linhas.length ? (
        <Table
          rows={linhas}
          rowKey={(linha) => `${linha.tipo}-${linha.id}`}
          columns={[
            { title: "Data", render: (linha) => <strong className="font-semibold">{formatDate(linha.date)}</strong>, className: "whitespace-nowrap" },
            { title: "Dia", render: (linha) => <span className="inline-block first-letter:uppercase">{formatWeekday(linha.date)}</span>, className: "max-md:hidden" },
            { title: "Situação", render: (linha) => <Badge tone={tipoBadge[linha.tipo].tone}>{tipoBadge[linha.tipo].label}</Badge> },
            { title: "Horário", render: (linha) => linha.range, className: "whitespace-nowrap" },
            { title: "Motivo", render: (linha) => linha.reason || <span className="text-muted">—</span> },
            {
              title: <span className="sr-only">Ações</span>,
              className: "w-px text-right whitespace-nowrap",
              render: (linha) =>
                pendingDelete === linha.id ? (
                  <TextButton danger disabled={busy} onClick={linha.remove}>
                    {linha.tipo === "block" ? "Confirmar liberação" : "Confirmar exclusão"}
                  </TextButton>
                ) : (
                  <SecondaryButton small onClick={() => setPendingDelete(linha.id)}>
                    <Trash2 size={14} />
                    {linha.tipo === "block" ? "Liberar" : "Excluir"}
                  </SecondaryButton>
                ),
            },
          ]}
        />
      ) : (
        <div className="border-t border-line-soft">
          <Empty title="Nenhuma exceção ou bloqueio programado." description="Cadastre feriados, horários especiais e bloqueios de horário." />
        </div>
      )}
    </Panel>
  );
}
