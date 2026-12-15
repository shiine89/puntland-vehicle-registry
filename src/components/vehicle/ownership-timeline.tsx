import { ChevronDown, Crown, UserRound } from "lucide-react";

type Owner = {
  id: string;
  full_name: string;
  phone: string | null;
  alt_phone?: string | null;
  national_id?: string | null;
  email?: string | null;
  district?: string | null;
  city?: string | null;
  address?: string | null;
  occupation?: string | null;
  gender?: string | null;
  date_of_birth?: string | null;
};

export type HistoryEntry = {
  id: string;
  owner_id: string;
  transfer_date: string;
  reason: string | null;
  created_at: string;
  owner: Owner | null;
};

const DAY = 86_400_000;

function duration(from: string, to: string): string {
  const days = Math.max(0, Math.round((Date.parse(`${to}T00:00:00`) - Date.parse(`${from}T00:00:00`)) / DAY));
  if (days < 31) return `${days} day${days === 1 ? "" : "s"}`;
  const months = Math.floor(days / 30.44);
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (!years) return `${months} month${months === 1 ? "" : "s"}`;
  return `${years} yr${years === 1 ? "" : "s"}${rest ? ` ${rest} mo` : ""}`;
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Full chain of ownership, newest first. The latest entry is the current
 * owner; earlier ones show how long each person held the vehicle.
 */
export function OwnershipTimeline({ history, currentOwnerId }: { history: HistoryEntry[]; currentOwnerId: string | null }) {
  // Chronological order decides owner numbers and each owner's end date.
  const chrono = [...history].sort((a, b) =>
    a.transfer_date === b.transfer_date ? a.created_at.localeCompare(b.created_at) : a.transfer_date.localeCompare(b.transfer_date),
  );
  if (chrono.length === 0) return <p className="text-sm text-muted-foreground">No ownership records.</p>;

  const rows = chrono.map((h, i) => ({
    ...h,
    // Only the first owner can be the initial registration; a later row with
    // that reason is a transfer recorded before earlier owners were added.
    reason: i > 0 && h.reason === "Initial registration" ? "Ownership sale" : h.reason,
    number: i + 1,
    until: chrono[i + 1]?.transfer_date ?? null,
    isCurrent: i === chrono.length - 1 && (!currentOwnerId || h.owner_id === currentOwnerId),
  }));
  const first = chrono[0].transfer_date;
  const newestFirst = [...rows].reverse();

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-primary/10 px-3 py-1 font-medium text-primary">
          {chrono.length} owner{chrono.length === 1 ? "" : "s"}
        </span>
        <span className="rounded-full bg-muted px-3 py-1 text-muted-foreground">Registered {first}</span>
        <span className="rounded-full bg-muted px-3 py-1 text-muted-foreground">
          {chrono.length - 1} transfer{chrono.length === 2 ? "" : "s"}
        </span>
      </div>

      <ol className="relative ml-3 space-y-3 border-l-2 border-border">
        {newestFirst.map((h) => {
          const o = h.owner;
          return (
            <li key={h.id} className="relative pl-5">
              <span
                className={`absolute -left-[9px] top-4 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-card ${h.isCurrent ? "bg-secondary" : "bg-muted-foreground/40"}`}
                aria-hidden
              />
              <details className={`group rounded-lg border transition-colors ${h.isCurrent ? "border-secondary/40 bg-secondary/5" : "border-border bg-card hover:bg-muted/40"}`} open={h.isCurrent}>
                <summary className="flex min-h-11 cursor-pointer list-none items-start gap-3 p-3 [&::-webkit-details-marker]:hidden">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-muted-foreground">#{h.number}</span>
                      <span className="font-medium">{o?.full_name ?? "Unknown owner"}</span>
                      {h.isCurrent && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase text-secondary-foreground">
                          <Crown className="h-3 w-3" /> Current owner
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {h.transfer_date} → {h.until ?? "present"} · {duration(h.transfer_date, h.until ?? today())}
                      {h.reason ? ` · ${h.reason}` : ""}
                    </div>
                  </div>
                  <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden />
                </summary>
                {o ? (
                  <dl className="grid gap-x-6 gap-y-1.5 border-t border-border/60 px-3 py-3 text-sm sm:grid-cols-2">
                    <Item k="Phone" v={o.phone} mono />
                    <Item k="Alt. phone" v={o.alt_phone} mono />
                    <Item k="National ID" v={o.national_id} mono />
                    <Item k="Email" v={o.email} />
                    <Item k="City" v={o.city} />
                    <Item k="District" v={o.district} />
                    <Item k="Address" v={o.address} />
                    <Item k="Occupation" v={o.occupation} />
                    <Item k="Gender" v={o.gender} />
                    <Item k="Date of birth" v={o.date_of_birth} />
                  </dl>
                ) : (
                  <p className="flex items-center gap-2 border-t border-border/60 px-3 py-3 text-sm text-muted-foreground">
                    <UserRound className="h-4 w-4" /> Owner record not available.
                  </p>
                )}
              </details>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Item({ k, v, mono }: { k: string; v: string | null | undefined; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-3 border-b border-border/40 py-1 last:border-0 sm:[&:nth-last-child(2)]:border-0">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className={`text-right font-medium ${mono ? "font-mono text-xs" : ""}`}>{v || "—"}</dd>
    </div>
  );
}
