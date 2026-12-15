export type VehicleKind =
  | "sedan" | "hatchback" | "suv" | "pickup" | "van" | "ambulance" | "bus" | "truck"
  | "fuelTanker" | "waterTanker" | "trailer" | "tractor" | "construction" | "motorcycle" | "bajaj";

// Well-known models seen on Puntland roads; the model is more specific than
// the free-text type, so it decides the silhouette when recognised.
const MODEL_KINDS: Array<[RegExp, VehicleKind]> = [
  [/hilux|tacoma|navara|ranger|d-?max|l200|tundra/, "pickup"],
  [/land ?cruiser|prado|patrol|escudo|vitara|rav ?4|pajero|fortuner|harrier|x-?trail/, "suv"],
  [/noah|voxy|hiace|probox|succeed|caravan|alphard/, "van"],
  [/coaster|rosa/, "bus"],
  [/vitz|yaris|fit|march|swift|passo/, "hatchback"],
  [/corolla|camry|premio|allion|sunny|mark ?x|crown|axio/, "sedan"],
  [/forward|canter|elf|fuso|dyna|actros|hino/, "truck"],
];

/** Maps a vehicle type (and, when known, its model) to an illustration. */
export function vehicleKind(type: string | null | undefined, model?: string | null): VehicleKind {
  const m = (model ?? "").toLowerCase();
  const t = (type ?? "").toLowerCase();
  // Specialised bodies (tankers, ambulance, bajaj...) keep their type even on a known chassis.
  const special = /tank|ambul|bajaj|three|trailer|tractor|construct|motor/.test(t);
  if (m && !special) for (const [re, kind] of MODEL_KINDS) if (re.test(m)) return kind;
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
