import { Plus, X } from "lucide-react";
import { type KeyboardEvent, useState } from "react";

interface TagsInputProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
  maxTags?: number;
}

const normalize = (text: string) => text.trim().replace(/\s+/g, " ");

export function TagsInput({ label, value, onChange, placeholder, suggestions = [], maxTags = 20 }: TagsInputProps) {
  const [text, setText] = useState("");
  const has = (tag: string) => value.some((item) => item.toLowerCase() === tag.toLowerCase());
  const full = value.length >= maxTags;

  const add = (raw: string) => {
    const tag = normalize(raw);
    if (tag && !has(tag) && !full) onChange([...value, tag]);
    setText("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add(text);
    } else if (event.key === "Backspace" && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  const available = suggestions.filter((suggestion) => !has(suggestion));

  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-medium">{label}</span>
      <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border border-line bg-white px-2 py-1.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
        {value.map((tag) => (
          <span key={tag} className="flex items-center gap-1 rounded-md bg-primary-soft py-0.5 pr-1 pl-2 text-sm font-medium text-primary">
            {tag}
            <button type="button" aria-label={`Remover ${tag}`} className="rounded p-0.5 hover:bg-primary/10" onClick={() => onChange(value.filter((item) => item !== tag))}>
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          aria-label={label}
          className="h-7! min-w-32 flex-1 border-0! px-1! ring-0!"
          value={text}
          disabled={full}
          placeholder={value.length ? "" : placeholder}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => add(text)}
        />
      </div>
      {available.length > 0 && !full && (
        <div className="flex flex-wrap gap-1.5">
          {available.map((suggestion) => (
            <button
              type="button"
              key={suggestion}
              onClick={() => add(suggestion)}
              className="flex items-center gap-1 rounded-full border border-dashed border-line px-2.5 py-0.5 text-xs text-muted hover:border-primary hover:text-primary"
            >
              <Plus size={11} />
              {suggestion}
            </button>
          ))}
        </div>
      )}
      <span className="text-xs text-muted">Digite e pressione Enter para adicionar.</span>
    </div>
  );
}
