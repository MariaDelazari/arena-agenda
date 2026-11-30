import { Copy } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "../../../components/Badge";
import { IconButton } from "../../../components/buttons";
import { Modal } from "../../../components/Modal";
import { useAppMessage } from "../../../contexts/MessageProvider";
import type { RequestLog } from "../../../types";
import { actionLabel, methodTones, moduleLabel, statusLabel } from "../shared/labels";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_1fr] border-b border-line-soft last:border-0 sm:grid-cols-[140px_1fr]">
      <dt className="bg-page px-3 py-2.5 text-muted">{label}</dt>
      <dd className="min-w-0 px-3 py-2.5 break-words">{children}</dd>
    </div>
  );
}

export function LogDetailsModal({ log, onClose }: { log: RequestLog; onClose: () => void }) {
  const message = useAppMessage();
  const copy = () =>
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(log.requestId))
      .then(() => message.success("Request ID copiado."))
      .catch(() => message.error("Não foi possível copiar."));

  return (
    <Modal title="Detalhes do log" wide onClose={onClose}>
      <dl className="overflow-hidden rounded-lg border border-line">
        <Row label="Data">{new Date(log.createdAt).toLocaleString("pt-BR")}</Row>
        <Row label="Usuário">{log.user ? [log.user.name, log.user.email].filter(Boolean).join(" · ") : "—"}</Row>
        <Row label="Módulo">{moduleLabel(log.module)}</Row>
        <Row label="Ação">{actionLabel(log.action)}</Row>
        <Row label="Método">
          <Badge tone={methodTones[log.method] ?? "muted"}>{log.method}</Badge>
        </Row>
        <Row label="Rota">
          <code className="text-sm">{log.route}</code>
        </Row>
        <Row label="Status">
          <Badge tone={log.success ? "success" : "danger"}>{statusLabel(log.statusCode, log.success)}</Badge>
        </Row>
        <Row label="Duração">{log.durationMs} ms</Row>
        <Row label="Request ID">
          <span className="inline-flex items-center gap-1">
            <code className="text-sm break-all">{log.requestId}</code>
            <IconButton aria-label="Copiar request ID" onClick={copy}>
              <Copy size={14} />
            </IconButton>
          </span>
        </Row>
        <Row label="IP">{log.ip ?? "—"}</Row>
        <Row label="User-Agent">
          <span className="text-sm">{log.userAgent ?? "—"}</span>
        </Row>
      </dl>
      <h3 className="mt-5 mb-2">Detalhes da requisição</h3>
      {log.details ? (
        <pre className="max-h-80 overflow-auto rounded-lg border border-line bg-page p-3 text-xs">{JSON.stringify(log.details, null, 2)}</pre>
      ) : (
        <p className="text-muted">A requisição não enviou dados.</p>
      )}
    </Modal>
  );
}
