/**
 * Registry mark (option A, "Taarikad"): a number plate with the blue regional
 * band and a green check, i.e. "a verified plate". Built on a 32px grid so it
 * stays legible at favicon size.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <rect x="2" y="7" width="28" height="18" rx="3" fill="#fff" stroke="#111" strokeWidth="2" />
      <rect x="3.5" y="8.5" width="6.5" height="15" rx="1.5" fill="var(--color-primary)" />
      <path d="M14 16.2l3.2 3.2 7.3-7.3" stroke="var(--color-secondary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Mark plus wordmark, used in headers. */
export function Logo({ subtitle, className }: { subtitle?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className ?? ""}`}>
      <LogoMark className="h-9 w-9 shrink-0 drop-shadow-sm" />
      <span className="leading-tight">
        <span className="block text-sm font-semibold">Puntland Vehicle Registry</span>
        {subtitle && <span className="block text-[11px] font-mono text-muted-foreground">{subtitle}</span>}
      </span>
    </span>
  );
}
