export function Chips({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {items.map((item) => (
        <span key={item} className="rounded-[5px] bg-[#f0f4eb] px-2 py-1 text-[11px] text-[#607554]">
          {item}
        </span>
      ))}
    </div>
  );
}
