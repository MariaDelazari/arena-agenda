import { CircleAlert, CircleCheck, X } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { IconButton } from "../components/buttons";

type MessageType = "success" | "error";

interface MessageApi {
  success: (text: string) => void;
  error: (text: string) => void;
  clear: () => void;
}

const MessageContext = createContext<MessageApi>({ success: () => {}, error: () => {}, clear: () => {} });

export function MessageProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{ type: MessageType; text: string }>();

  const show = useCallback((type: MessageType, text: string) => {
    setMessage({ type, text });
    window.setTimeout(() => setMessage((current) => (current?.text === text ? undefined : current)), 5000);
  }, []);

  const api = useMemo(
    () => ({
      success: (text: string) => show("success", text),
      error: (text: string) => show("error", text),
      clear: () => setMessage(undefined),
    }),
    [show],
  );

  const Icon = message?.type === "error" ? CircleAlert : CircleCheck;

  return (
    <MessageContext.Provider value={api}>
      {children}
      {message && (
        <div
          role={message.type === "error" ? "alert" : "status"}
          className={`fixed right-4 bottom-4 z-[100] flex max-w-[calc(100vw-32px)] items-center gap-3 rounded-md border bg-white px-4 py-3 shadow-lg ${message.type === "error" ? "border-danger text-danger" : "border-primary text-primary"}`}
        >
          <Icon size={18} className="shrink-0" />
          <span className="text-ink">{message.text}</span>
          <IconButton aria-label="Fechar mensagem" onClick={() => setMessage(undefined)}>
            <X size={16} />
          </IconButton>
        </div>
      )}
    </MessageContext.Provider>
  );
}

export function useAppMessage() {
  return useContext(MessageContext);
}
