import { Search } from "lucide-react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

export function SearchInput({ value, onChange, placeholder }: SearchInputProps) {
  return (
    <label className="min-w-full flex-1 flex-row items-center gap-2 rounded-[9px] border border-[#e0e6db] bg-white pl-3 text-[#8b9682] md:max-w-[340px] md:min-w-[225px]">
      <Search size={18} />
      <input
        aria-label={placeholder}
        className="!border-0 !bg-transparent !pl-0 text-xs !shadow-none !ring-0"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}
