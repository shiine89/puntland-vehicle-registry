import { makeT, type Translate } from "@/lib/i18n/context";

// Shared option lists for the vehicle registration and edit forms.
export const vehicleTypes = [
  "Sedan", "Hatchback", "SUV", "Pickup", "Van", "Minibus", "Bus", "Truck",
  "Fuel tanker", "Water tanker", "Trailer", "Tractor", "Construction",
  "Ambulance", "Motorcycle", "Three-wheeler (Bajaj)",
] as const;
export const fuelTypes = ["Petrol", "Diesel", "Hybrid", "Electric", "LPG"] as const;
export const transmissions = ["Manual", "Automatic", "CVT"] as const;
export const driveTypes = ["FWD", "RWD", "AWD", "4WD"] as const;
export const vehicleStatuses = ["active", "suspended", "sold", "expired"] as const;

export const imageTypes = ["Front", "Back", "Side", "Interior", "Engine", "Other photo"] as const;
export const documentTypes = ["Logbook", "Insurance", "Customs clearance", "Police clearance", "Inspection report", "Other document"] as const;

export const incidentTypes = [
  { label: "Stolen", flag: "stolen" },
  { label: "Wanted by police", flag: "wanted" },
  { label: "Blacklisted", flag: "blacklisted" },
  { label: "Accident", flag: null },
  { label: "Other", flag: null },
] as const;

const DAY_MS = 86_400_000;

/** Days until the registration expires; negative once it has expired. */
export function daysUntilExpiry(expiry: string | null | undefined, now = new Date()): number | null {
  if (!expiry) return null;
  const end = new Date(`${expiry}T00:00:00`);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((end.getTime() - today.getTime()) / DAY_MS);
}

/** ISO date (YYYY-MM-DD) one year after the later of today and the current expiry. */
export function nextExpiryDate(expiry: string | null | undefined, now = new Date()): string {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const current = expiry ? new Date(`${expiry}T00:00:00`) : today;
  const base = current > today ? current : today;
  const next = new Date(base.getFullYear() + 1, base.getMonth(), base.getDate());
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}`;
}

/** Human label and tone for a registration expiry date (translated when `t` is given). */
export function expiryBadge(expiry: string | null | undefined, t?: Translate) {
  const days = daysUntilExpiry(expiry);
  const tr = t ?? makeT("en");
  if (days === null) return { tone: "muted" as const, text: tr("expiry.none") };
  if (days < 0) return { tone: "danger" as const, text: days === -1 ? tr("expiry.expiredOne") : tr("expiry.expired", { n: -days }) };
  if (days === 0) return { tone: "warn" as const, text: tr("expiry.today") };
  if (days <= 30) return { tone: "warn" as const, text: days === 1 ? tr("expiry.soonOne") : tr("expiry.soon", { n: days }) };
  return { tone: "ok" as const, text: tr("expiry.valid", { date: expiry ?? "" }) };
}
