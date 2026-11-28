import { useState, type ComponentProps, type KeyboardEvent } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { TextInput } from "../TextInput";
import type { FieldProps } from "../shared/Field";

type PasswordInputProps = FieldProps & Omit<ComponentProps<"input">, "type">;

export function PasswordInput({ help, onKeyUp, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  const handleKeyUp = (event: KeyboardEvent<HTMLInputElement>) => {
    setCapsLock(event.getModifierState("CapsLock"));
    onKeyUp?.(event);
  };

  return (
    <TextInput
      {...props}
      type={visible ? "text" : "password"}
      icon={Lock}
      onKeyUp={handleKeyUp}
      help={capsLock ? <span className="text-warning">Caps Lock está ativado.</span> : help}
      trailing={
        <button
          type="button"
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          onClick={() => setVisible((value) => !value)}
          className="flex size-8 items-center justify-center rounded text-muted hover:text-ink"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
    />
  );
}
