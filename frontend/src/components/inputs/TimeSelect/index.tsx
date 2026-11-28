import type { ComponentProps } from "react";
import { formatTime } from "../../../utils/time";

const minutes = Array.from({ length: 49 }, (_, i) => i * 30);

type TimeSelectProps = ComponentProps<"select"> & { end?: boolean };

export function TimeSelect({ end = false, className = "!w-24", ...props }: TimeSelectProps) {
  return (
    <select className={className} {...props}>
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
