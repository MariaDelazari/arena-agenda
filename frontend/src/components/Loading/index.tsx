import { LoaderCircle } from "lucide-react";

export function Loading({ text = "Carregando…" }: { text?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 p-8 text-muted" role="status">
      <LoaderCircle size={18} className="animate-spin" />
      {text}
    </div>
  );
}
