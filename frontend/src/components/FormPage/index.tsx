import { type LucideIcon, Save } from "lucide-react";
import type { ReactNode } from "react";
import { PrimaryButton, SecondaryButton } from "../buttons";
import { Loading } from "../Loading";
import { PageHeader } from "../PageHeader";
import { Panel } from "../Panel";

interface FormPageProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  formId: string;
  submitLabel: string;
  busy: boolean;
  canSubmit?: boolean;
  loading?: boolean;
  onCancel: () => void;
  onSubmit: () => void;
  children: ReactNode;
}

export function FormPage({ icon, title, subtitle, formId, submitLabel, busy, canSubmit = true, loading = false, onCancel, onSubmit, children }: FormPageProps) {
  const actions = (
    <>
      <SecondaryButton onClick={onCancel}>Cancelar</SecondaryButton>
      <PrimaryButton type="submit" form={formId} disabled={busy || loading || !canSubmit}>
        <Save size={16} />
        {busy ? "Salvando…" : submitLabel}
      </PrimaryButton>
    </>
  );

  return (
    <>
      <PageHeader icon={icon} title={title} subtitle={subtitle} actions={actions} />
      <Panel>
        {loading ? (
          <Loading />
        ) : (
          <form id={formId} onSubmit={onSubmit} noValidate>
            {children}
            <div className="flex justify-end gap-2 px-5 py-4">{actions}</div>
          </form>
        )}
      </Panel>
    </>
  );
}
