// Shared option lists for the vehicle registration and edit forms.
export const vehicleTypes = ["Sedan", "SUV", "Pickup", "Truck", "Bus", "Motorcycle", "Van", "Tanker", "Trailer", "Tractor"] as const;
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

/** Human label and tone for a registration expiry date. */
export function expiryBadge(expiry: string | null | undefined) {
  const days = daysUntilExpiry(expiry);
  if (days === null) return { tone: "muted" as const, text: "No expiry date" };
  if (days < 0) return { tone: "danger" as const, text: `Expired ${-days} day${days === -1 ? "" : "s"} ago` };
  if (days <= 30) return { tone: "warn" as const, text: `Expires in ${days} day${days === 1 ? "" : "s"}` };
  return { tone: "ok" as const, text: `Valid until ${expiry}` };
}
