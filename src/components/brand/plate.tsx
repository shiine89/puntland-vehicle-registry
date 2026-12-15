import { plateArabicDigits } from "@/lib/plate";

const sizes = {
  sm: { box: "w-[7.5rem] rounded-[5px] border-[1.5px] px-1.5 pb-0.5 pt-[1px]", top: "text-[5px] h-2", emblem: "h-2 w-2", num: "text-[15px]", ar: "text-[13px]" },
  md: { box: "w-[12rem] rounded-md border-2 px-2.5 pb-1 pt-0.5", top: "text-[8px] h-3.5", emblem: "h-3.5 w-3.5", num: "text-[26px]", ar: "text-[22px]" },
  lg: { box: "w-[17rem] sm:w-[19rem] rounded-lg border-[2.5px] px-3.5 pb-1.5 pt-1", top: "text-[10px] sm:text-[11px] h-5", emblem: "h-5 w-5", num: "text-[38px] sm:text-[42px]", ar: "text-[32px] sm:text-[36px]" },
} as const;

/** Simplified registry crest (shield + star); a stand-in, not the official coat of arms. */
function PlateEmblem({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden>
      <path d="M10 1 18 4v5.5c0 4.6-3.3 8-8 9.5-4.7-1.5-8-4.9-8-9.5V4Z" fill="#0057B8" />
      <path d="M2.2 12.5h15.6c-1.2 3-3.9 5.1-7.8 6.4-3.9-1.3-6.6-3.4-7.8-6.4Z" fill="#008A5A" />
      <path d="m10 4.6 1.2 2.5 2.7.3-2 1.9.5 2.7L10 10.7 7.6 12l.5-2.7-2-1.9 2.7-.3Z" fill="#FFB400" />
    </svg>
  );
}

/**
 * A Puntland number plate: white plate, black border, "PUNTLAND" / crest /
 * Arabic name on top, the plate number with its Eastern Arabic digits below.
 */
export function Plate({ plate, size = "md", className }: { plate: string; size?: keyof typeof sizes; className?: string }) {
  const s = sizes[size];
  const arabic = plateArabicDigits(plate);
  return (
    <span
      role="img"
      aria-label={`Plate ${plate}`}
      className={`inline-flex max-w-full shrink-0 flex-col border-neutral-900 bg-white text-neutral-900 shadow-[0_1px_0_rgba(0,0,0,0.08),inset_0_-2px_0_rgba(0,0,0,0.05)] ${s.box} ${className ?? ""}`}
    >
      <span className={`flex items-center justify-between font-sans font-extrabold leading-none tracking-wide ${s.top}`} aria-hidden>
        <span>PUNTLAND</span>
        <PlateEmblem className={s.emblem} />
        <span lang="ar" dir="rtl" className="font-bold">بونتلاند</span>
      </span>
      <span className="flex items-baseline justify-between gap-2 leading-none" aria-hidden>
        <span className={`font-sans font-black tracking-[0.04em] tabular-nums ${s.num}`}>{plate}</span>
        {arabic && <span lang="ar" dir="rtl" className={`font-bold ${s.ar}`}>{arabic}</span>}
      </span>
    </span>
  );
}
