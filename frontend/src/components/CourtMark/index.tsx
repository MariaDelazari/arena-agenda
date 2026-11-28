export function CourtMark({ size = 48, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" className={className}>
      <rect x="7" y="5" width="34" height="38" rx="5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M7 24h34M24 5v38" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="24" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M15 5v9h18V5M15 43v-9h18v9" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function Brand({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 text-xl font-bold ${className}`}>
      <CourtMark size={26} className="text-lime" />
      Arena Fácil
    </span>
  );
}
