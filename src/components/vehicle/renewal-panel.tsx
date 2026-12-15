import { useState } from "react";
import { toast } from "sonner";
import { CalendarClock, Loader2, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { friendlyDbError } from "@/lib/db-errors";
import { expiryBadge, nextExpiryDate } from "@/lib/vehicle-options";
import { inputClass } from "@/components/form-field";
import { useI18n } from "@/lib/i18n/context";

const toneClass = {
  muted: "bg-muted text-muted-foreground",
  danger: "bg-destructive/10 text-destructive",
  warn: "bg-warning/20 text-warning-foreground",
  ok: "bg-secondary/15 text-secondary",
};

export function RenewalPanel({
  vehicleId, expiry, status, canEdit, onChange,
}: {
  vehicleId: string;
  expiry: string | null;
  status: string;
  canEdit: boolean;
  onChange: () => void;
}) {
  const [date, setDate] = useState(() => nextExpiryDate(expiry));
  const [busy, setBusy] = useState(false);
  const { t } = useI18n();
  const badge = expiryBadge(expiry, t);

  async function renew(e: React.FormEvent) {
    e.preventDefault();
    if (expiry && date <= expiry) return toast.error("The new expiry date must be after the current one.");
    setBusy(true);
    // Only an expired registration becomes active again; suspended/sold keep their status.
    const { error } = await supabase.from("vehicles")
      .update({ expiry_date: date, ...(status === "expired" ? { status: "active" } : {}) })
      .eq("id", vehicleId);
    setBusy(false);
    if (error) return toast.error(friendlyDbError(error, "Renewal failed"));
    toast.success(`Registration renewed until ${date}`);
    onChange();
  }

  return (
    <div className="space-y-3">
      <div className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium ${toneClass[badge.tone]}`}>
        <CalendarClock className="h-4 w-4"/> {badge.text}
      </div>
      {canEdit && (
        <form onSubmit={renew} className="flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
          <input type="date" value={date} min={expiry ?? undefined} onChange={(e) => setDate(e.target.value)} aria-label="New expiry date" required className={inputClass}/>
          <button type="submit" disabled={busy}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground hover:opacity-90 disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin"/> : <RefreshCw className="h-4 w-4"/>} Renew
          </button>
        </form>
      )}
    </div>
  );
}
