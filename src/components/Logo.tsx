export function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-xl font-semibold tracking-tight ${className}`}>
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill={light ? "#fff" : "#1f4e5f"} />
        <path d="M8 15.5 16 9l8 6.5V24a1 1 0 0 1-1 1h-4.5v-5h-5v5H9a1 1 0 0 1-1-1z" fill={light ? "#1f4e5f" : "#f6f1ea"} />
        <circle cx="23.5" cy="9.5" r="3" fill="#e07a5f" />
      </svg>
      <span className={light ? "text-white" : "text-ink"}>Welkit</span>
    </span>
  );
}
