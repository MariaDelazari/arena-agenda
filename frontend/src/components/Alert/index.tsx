export function Alert({ message, className = "" }: { message?: string; className?: string }) {
  return message ? (
    <div
      role="alert"
      className={`my-3.5 rounded-[10px] border border-[#f2d5cf] bg-[#fff1ef] px-4 py-[13px] break-words text-[#8b342d] ${className}`}
    >
      {message}
    </div>
  ) : null;
}
