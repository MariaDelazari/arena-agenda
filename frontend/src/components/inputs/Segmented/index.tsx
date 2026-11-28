interface SegmentedProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}

export function Segmented<T extends string>({ value, options, onChange, label }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg bg-page p-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            type="button"
            role="radio"
            aria-checked={selected}
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`h-8 rounded-md px-4 font-medium transition-colors ${selected ? "bg-white text-primary shadow-card" : "text-muted hover:text-ink"}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
