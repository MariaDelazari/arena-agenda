import { Activity, CalendarCheck, CircleAlert, CircleCheck, Eye, RefreshCw, ScrollText, UsersRound } from "lucide-react";
import { Badge } from "../../../components/Badge";
import { IconButton, SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { FilterPanel } from "../../../components/FilterPanel";
import { FilterField, SearchInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { MetricCard } from "../../../components/MetricCard";
import { PageHeader } from "../../../components/PageHeader";
import { Pagination } from "../../../components/Pagination";
import { Panel } from "../../../components/Panel";
import { Table } from "../../../components/Table";
import type { RequestLog } from "../../../types";
import { formatDateTime } from "../../../utils/format";
import { LogDetailsModal } from "../@components/LogDetailsModal";
import { actionLabel, methodOptions, methodTones, moduleLabel } from "../shared/labels";
import { useLogs } from "./useLogs";

export function Logs() {
  const { filters, result, summary, modules, loading, selected, canClear, reload, setSelected, setPage, setFilter, clear } = useLogs();

  return (
    <>
      <PageHeader
        icon={ScrollText}
        title="Logs de auditoria"
        subtitle="Criações, edições, exclusões e tentativas de login. A lista se atualiza sozinha a cada 10 segundos."
        actions={
          <SecondaryButton onClick={() => void reload()}>
            <RefreshCw size={16} />
            Atualizar
          </SecondaryButton>
        }
      />
      {summary && (
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
          <MetricCard label="Registros" value={summary.total} icon={Activity} />
          <MetricCard label="Sucessos" value={summary.successes} icon={CircleCheck} tone="success" />
          <MetricCard label="Falhas" value={summary.failures} icon={CircleAlert} tone="warning" />
          <MetricCard label="Hoje" value={summary.today} icon={CalendarCheck} tone="info" />
          <MetricCard label="Usuários" value={summary.distinctUsers} icon={UsersRound} />
        </div>
      )}
      <FilterPanel hint="Busque por rota, usuário ou IP." canClear={canClear} onClear={clear}>
        <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Buscar por rota, usuário ou IP" />
        <FilterField label="Módulo">
          <select value={filters.module} onChange={(event) => setFilter("module", event.target.value)}>
            <option value="">Todos</option>
            {modules.map((module) => (
              <option key={module} value={module}>
                {moduleLabel(module)}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Método">
          <select value={filters.method} onChange={(event) => setFilter("method", event.target.value)}>
            <option value="">Todos</option>
            {methodOptions.map((method) => (
              <option key={method}>{method}</option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Resultado">
          <select value={filters.success} onChange={(event) => setFilter("success", event.target.value as "" | "true" | "false")}>
            <option value="">Todos</option>
            <option value="true">Sucesso</option>
            <option value="false">Falha</option>
          </select>
        </FilterField>
        <FilterField label="De">
          <input type="date" value={filters.dateFrom} max={filters.dateTo || undefined} onChange={(event) => setFilter("dateFrom", event.target.value)} />
        </FilterField>
        <FilterField label="Até">
          <input type="date" value={filters.dateTo} min={filters.dateFrom || undefined} onChange={(event) => setFilter("dateTo", event.target.value)} />
        </FilterField>
      </FilterPanel>
      <Panel>
        {loading ? (
          <Loading />
        ) : result.data.length ? (
          <>
            <Table<RequestLog>
              rows={result.data}
              rowKey={(log) => log.id}
              columns={[
                { title: "Data", className: "whitespace-nowrap", render: (log) => formatDateTime(log.createdAt) },
                {
                  title: "Usuário",
                  render: (log) => <span className="block max-w-56 truncate">{log.user?.name || log.user?.email || "—"}</span>,
                },
                { title: "Módulo", className: "whitespace-nowrap", render: (log) => moduleLabel(log.module) },
                { title: "Ação", className: "whitespace-nowrap", render: (log) => actionLabel(log.action) },
                { title: "Método", render: (log) => <Badge tone={methodTones[log.method] ?? "muted"}>{log.method}</Badge> },
                {
                  title: "Rota",
                  render: (log) => <code className="block max-w-64 truncate text-sm">{log.route}</code>,
                },
                {
                  title: "Status",
                  render: (log) => <Badge tone={log.success ? "success" : "danger"}>{log.statusCode}</Badge>,
                },
                {
                  title: <span className="sr-only">Ações</span>,
                  className: "w-px",
                  render: (log) => (
                    <IconButton aria-label="Ver detalhes" onClick={() => setSelected(log)}>
                      <Eye size={16} />
                    </IconButton>
                  ),
                },
              ]}
            />
            <Pagination page={result.meta.page} limit={result.meta.limit} total={result.meta.total} onChange={setPage} />
          </>
        ) : (
          <Empty title="Nenhum log encontrado" description={canClear ? "Ajuste ou limpe os filtros." : undefined} />
        )}
      </Panel>
      {selected && <LogDetailsModal log={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
