import type { ComponentProps } from "react";
import { formatTime } from "../../../utils/time";

const minutes = Array.from({ length: 49 }, (_, i) => i * 30);

type TimeSelectProps = ComponentProps<"select"> & {
  end?: boolean;
};

export function TimeSelect({ end = false, className = "", ...props }: TimeSelectProps) {
  return (
    <select className={`!min-h-9 !w-[82px] !p-[7px] text-[11px] ${className}`} {...props}>
      {minutes
        .filter((minute) => (end ? minute > 0 : minute < 1440))
        .map((minute) => (
          <option key={minute} value={minute}>
            {formatTime(minute)}
          </option>
        ))}
    </select>
  );
}
