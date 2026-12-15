import { useId } from "react";

/**
 * Registry mark: a shield (state authority) holding a road with a centre
 * line (transport). Built on a 32px grid so it stays legible at favicon size.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  const gid = useId();
  return (
    <svg viewBox="0 0 32 32" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={gid} x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--color-primary)" />
          <stop offset="1" stopColor="var(--color-secondary)" />
        </linearGradient>
      </defs>
      <path d="M16 2 28 6v9c0 7.5-5.2 13.2-12 15C9.2 28.2 4 22.5 4 15V6Z" fill={`url(#${gid})`} />
      <path d="M11 24.5 14.6 9.5M21 24.5 17.4 9.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M16 23v-3M16 16.5v-2.6M16 11.2V10" stroke="var(--color-accent)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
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
