import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { IconButton } from "../buttons";

interface ModalProps {
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
}

export function Modal({ title, description, children, onClose }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[calc(100svh-48px)] w-[min(560px,calc(100vw-30px))] overflow-auto rounded-[17px] border border-[#dee7d3] bg-white p-[26px] text-ink shadow-[0_20px_90px_#0923142b] backdrop:bg-[#122c2185] backdrop:backdrop-blur-[3px] max-md:px-5 max-md:py-[23px]"
    >
      <div className="mb-6 flex items-start justify-between gap-[15px]">
        <div>
          <h2 className="text-[23px]">{title}</h2>
          {description && <p className="mt-2 text-xs text-[#8a967d]">{description}</p>}
        </div>
        <IconButton aria-label="Fechar janela" onClick={onClose}>
          <X />
        </IconButton>
      </div>
      {children}
    </dialog>
  );
}
