export type VehicleKind =
  | "sedan" | "hatchback" | "suv" | "pickup" | "van" | "ambulance" | "bus" | "truck"
  | "fuelTanker" | "waterTanker" | "trailer" | "tractor" | "construction" | "motorcycle" | "bajaj";

/** Maps a free-text vehicle type (including older values) to an illustration. */
export function vehicleKind(type: string | null | undefined): VehicleKind {
  const t = (type ?? "").toLowerCase();
  if (t.includes("bajaj") || t.includes("three")) return "bajaj";
  if (t.includes("motor")) return "motorcycle";
  if (t.includes("ambul")) return "ambulance";
  if (t.includes("minibus") || t.includes("van")) return "van";
  if (t.includes("bus")) return "bus";
  if (t.includes("water")) return "waterTanker";
  if (t.includes("tank") || t.includes("fuel")) return "fuelTanker";
  if (t.includes("trailer")) return "trailer";
  if (t.includes("tractor")) return "tractor";
  if (t.includes("construct") || t.includes("crane") || t.includes("excav")) return "construction";
  if (t.includes("truck") || t.includes("lorry")) return "truck";
  if (t.includes("pick")) return "pickup";
  if (t.includes("suv") || t.includes("jeep")) return "suv";
  if (t.includes("hatch")) return "hatchback";
  return "sedan";
}

// English and Somali colour words that registrars commonly type.
const COLORS: Array<[string[], string]> = [
  [["white", "cad", "caddaan"], "#f8fafc"],
  [["black", "madow"], "#27272a"],
  [["silver", "grey", "gray", "dambas", "lacag"], "#a1a1aa"],
  [["blue", "buluug"], "#2563eb"],
  [["red", "casaan", "cas"], "#dc2626"],
  [["green", "cagaar"], "#16a34a"],
  [["yellow", "jaalle", "huruud"], "#eab308"],
  [["orange", "liin"], "#ea580c"],
  [["brown", "bunni"], "#92400e"],
  [["gold", "dahab"], "#ca8a04"],
  [["beige", "cream"], "#e7dcc4"],
];

/** Body colour for the illustration; falls back to the brand blue. */
export function vehicleBodyColor(color: string | null | undefined): string {
  const c = (color ?? "").toLowerCase();
  for (const [words, hex] of COLORS) if (words.some((w) => c.includes(w))) return hex;
  return "#0057B8";
}
