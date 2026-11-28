import { LoaderCircle } from "lucide-react";

export function Loading({ text = "Carregando dados…" }: { text?: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5 p-[42px] text-[13px] text-muted" role="status">
      <LoaderCircle size={20} className="animate-spin" />
      {text}
    </div>
  );
}
