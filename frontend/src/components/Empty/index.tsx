import type { ReactNode } from "react";

export function Empty({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
      <strong>{title}</strong>
      {description && <p className="text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
