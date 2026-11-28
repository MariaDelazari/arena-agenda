import { MapPin } from "lucide-react";

export function Location({ address }: { address: string }) {
  return (
    <span className="flex items-center gap-[5px] text-xs text-[#627456]">
      <MapPin size={14} className="shrink-0" />
      {address}
    </span>
  );
}
