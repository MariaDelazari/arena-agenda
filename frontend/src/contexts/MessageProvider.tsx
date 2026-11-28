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
          className={`fixed bottom-[26px] left-1/2 z-[100] flex max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-3 rounded-xl px-4 py-3.5 text-[13px] text-white shadow-[0_6px_30px_#12271c33] ${message.type === "error" ? "bg-danger" : "bg-forest"}`}
        >
          <Icon size={20} className="shrink-0 text-lime" />
          <span>{message.text}</span>
          <IconButton light aria-label="Fechar mensagem" onClick={() => setMessage(undefined)}>
            <X size={17} />
          </IconButton>
        </div>
      )}
    </MessageContext.Provider>
  );
}

export function useAppMessage() {
  return useContext(MessageContext);
}
