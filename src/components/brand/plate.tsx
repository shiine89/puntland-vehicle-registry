const sizes = {
  sm: { box: "h-7 text-xs rounded", band: "w-4 text-[7px]", text: "px-1.5 tracking-wider" },
  md: { box: "h-10 text-lg rounded-md", band: "w-6 text-[9px]", text: "px-3 tracking-[0.12em]" },
  lg: { box: "h-14 text-3xl sm:text-4xl rounded-lg", band: "w-8 text-[11px]", text: "px-4 tracking-[0.14em]" },
};

/**
 * A number plate as it looks on the car: white plate, dark border, blue
 * regional band. Used wherever a plate number is the main identifier.
 */
export function Plate({ plate, size = "md", className }: { plate: string; size?: keyof typeof sizes; className?: string }) {
  const s = sizes[size];
  return (
    <span
      className={`inline-flex max-w-full items-stretch overflow-hidden border-2 border-foreground/85 bg-white font-mono font-bold text-neutral-900 shadow-[inset_0_-2px_0_rgba(0,0,0,0.06)] ${s.box} ${className ?? ""}`}
      aria-label={`Plate ${plate}`}
    >
      <span className={`flex shrink-0 flex-col items-center justify-center bg-primary font-sans font-bold leading-none text-white ${s.band}`} aria-hidden>
        PL
      </span>
      <span className={`flex min-w-0 items-center truncate ${s.text}`}>{plate}</span>
    </span>
  );
}
