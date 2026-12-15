import { vehicleBodyColor, vehicleKind, type VehicleKind } from "@/lib/vehicle-art";

const GLASS = "#cfe6fb";
const INK = "#1f2937";

type Shape = { body: string; windows?: string[]; wheels: Array<[number, number?]>; extra?: (color: string) => React.ReactNode };

// Side views on a 160x80 grid, ground at y=70. Simple flat shapes: they
// read as "this kind of vehicle" at small sizes without pretending to be a photo.
const SHAPES: Record<VehicleKind, Shape> = {
  sedan: {
    body: "M14 58Q14 48 26 46L48 44 62 32Q66 29 72 29H104Q110 29 116 34L128 44 142 47Q148 49 148 56V60H14Z",
    windows: ["M66 34 74 32H96V44H58Z", "M100 32H110L122 44H100Z"],
    wheels: [[40], [122]],
  },
  hatchback: {
    body: "M16 58Q16 48 28 46L50 44 64 30Q67 28 72 28H118Q126 28 128 36L130 46 144 48Q148 50 148 56V60H16Z",
    windows: ["M68 32 74 31H94V44H58Z", "M98 31H118Q123 31 124 36L126 44H98Z"],
    wheels: [[40], [124]],
  },
  suv: {
    body: "M14 60V48Q14 42 22 41L40 40 52 24Q55 20 62 20H126Q134 20 138 26L144 40Q148 42 148 48V60Z",
    windows: ["M56 26Q58 24 62 24H84V39H46Z", "M88 24H110V39H88Z", "M114 24H128Q132 24 134 28L138 39H114Z"],
    wheels: [[40], [122]],
  },
  pickup: {
    body: "M12 60V48Q12 42 20 41L36 40 48 24Q51 21 58 21H84Q90 21 90 27V42H148V60Z",
    windows: ["M52 26Q54 24 58 24H70V39H44Z", "M74 24H84Q86 24 86 27V39H74Z"],
    wheels: [[36], [124]],
    extra: () => <rect x="94" y="42" width="52" height="5" fill="#000" opacity="0.12" />,
  },
  van: {
    body: "M12 60V42Q12 36 18 32L34 20Q38 16 46 16H140Q148 16 148 24V60Z",
    windows: ["M38 22H58V36H22Z", "M64 22H86V36H64Z", "M92 22H114V36H92Z", "M120 22H142V36H120Z"],
    wheels: [[36], [124]],
  },
  ambulance: {
    body: "M12 60V42Q12 36 18 32L34 20Q38 16 46 16H140Q148 16 148 24V60Z",
    windows: ["M38 22H58V36H22Z"],
    wheels: [[36], [124]],
    extra: () => (
      <g>
        <rect x="12" y="44" width="136" height="5" fill="#dc2626" />
        <path d="M100 24h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#dc2626" />
      </g>
    ),
  },
  bus: {
    body: "M8 60V22Q8 14 16 14H144Q152 14 152 22V60Z",
    windows: [16, 38, 60, 82, 104, 126].map((x) => `M${x} 20H${x + 18}V36H${x}Z`),
    wheels: [[34], [128]],
    extra: () => <rect x="8" y="42" width="144" height="4" fill="#000" opacity="0.12" />,
  },
  truck: {
    body: "M10 60V38Q10 30 16 28L24 18Q26 16 30 16H44Q48 16 48 20V60Z",
    windows: ["M26 20H44V32H16Z"],
    wheels: [[30], [104], [130]],
    extra: (c) => <rect x="52" y="10" width="98" height="46" rx="2" fill={c} stroke={INK} strokeWidth="1.5" opacity="0.9" />,
  },
  fuelTanker: {
    body: "M10 60V38Q10 30 16 28L24 18Q26 16 30 16H44Q48 16 48 20V60Z",
    windows: ["M26 20H44V32H16Z"],
    wheels: [[30], [104], [130]],
    extra: () => (
      <g>
        <rect x="54" y="20" width="94" height="32" rx="16" fill="#e5e7eb" stroke={INK} strokeWidth="1.5" />
        <rect x="54" y="34" width="94" height="4" fill="#f59e0b" />
        <rect x="52" y="52" width="98" height="6" fill={INK} />
      </g>
    ),
  },
  waterTanker: {
    body: "M10 60V38Q10 30 16 28L24 18Q26 16 30 16H44Q48 16 48 20V60Z",
    windows: ["M26 20H44V32H16Z"],
    wheels: [[30], [104], [130]],
    extra: () => (
      <g>
        <rect x="54" y="20" width="94" height="32" rx="16" fill="#60a5fa" stroke={INK} strokeWidth="1.5" />
        <path d="M70 36c4-6 8-6 12 0s8 6 12 0 8-6 12 0 8 6 12 0" stroke="#fff" strokeWidth="2" fill="none" />
        <rect x="52" y="52" width="98" height="6" fill={INK} />
      </g>
    ),
  },
  trailer: {
    body: "M20 54V14Q20 10 24 10H146Q150 10 150 14V54Z",
    wheels: [[110], [134]],
    extra: () => <path d="M4 52H20" stroke={INK} strokeWidth="3" strokeLinecap="round" />,
  },
  tractor: {
    body: "M30 52V18H60V36H112Q116 36 116 40V52Z",
    windows: ["M34 22H56V34H34Z"],
    wheels: [[44, 16], [116, 9]],
    extra: () => <path d="M96 36V24" stroke={INK} strokeWidth="3" strokeLinecap="round" />,
  },
  construction: {
    body: "M30 50V28Q30 24 34 24H62Q66 24 66 28V50Z",
    windows: ["M34 28H52V40H34Z"],
    wheels: [],
    extra: (c) => (
      <g>
        <rect x="18" y="52" width="96" height="14" rx="7" fill={INK} />
        <path d="M66 34 108 12 138 30" stroke={c} strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M132 28l12 4-4 14-14-6z" fill={INK} />
      </g>
    ),
  },
  motorcycle: {
    body: "M62 40Q70 30 86 32L100 34 96 44H66Z",
    wheels: [[38, 13], [122, 13]],
    extra: (c) => (
      <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M38 57 66 44M96 44 122 57M100 34 108 22h8" />
        <path d="M60 34h18" stroke={c} strokeWidth="5" />
      </g>
    ),
  },
  bajaj: {
    body: "M20 60V36Q20 20 40 18H100Q118 18 124 32L136 52V60Z",
    windows: ["M46 24H96V42H40Z"],
    wheels: [[40], [124, 8]],
  },
};

/** Side-view illustration for a vehicle type, tinted with the vehicle's colour. */
export function VehicleIllustration({ type, model, color, className }: { type: string | null | undefined; model?: string | null; color?: string | null; className?: string }) {
  const kind = vehicleKind(type, model);
  const shape = SHAPES[kind];
  const fill = vehicleBodyColor(color);
  return (
    <svg viewBox="0 0 160 80" className={className} role="img" aria-label={`${[model, type].filter(Boolean).join(" ") || "Vehicle"} illustration`}>
      <ellipse cx="80" cy="72" rx="70" ry="4" fill="#000" opacity="0.08" />
      <path d={shape.body} fill={fill} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      {shape.extra?.(fill)}
      {shape.windows?.map((d) => <path key={d} d={d} fill={GLASS} stroke={INK} strokeWidth="1" />)}
      {shape.wheels.map(([x, r = 9]) => (
        <g key={x}>
          <circle cx={x} cy={70 - r} r={r} fill={INK} />
          <circle cx={x} cy={70 - r} r={r * 0.45} fill="#9ca3af" />
        </g>
      ))}
    </svg>
  );
}
