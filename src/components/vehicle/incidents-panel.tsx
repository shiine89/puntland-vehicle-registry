import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Loader2, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { friendlyDbError } from "@/lib/db-errors";
import { incidentTypes } from "@/lib/vehicle-options";
import { Field, inputClass } from "@/components/form-field";

export type Incident = {
  id: string;
  incident_type: string;
  description: string | null;
  status: string;
  reported_date: string;
};

export function IncidentsPanel({
  vehicleId,
  incidents,
  isStolen,
  canEdit,
  onChange,
}: {
  vehicleId: string;
  incidents: Incident[];
  isStolen: boolean;
  canEdit: boolean;
  onChange: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<string>(incidentTypes[0].label);
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const flag = incidentTypes.find((t) => t.label === type)?.flag ?? null;
  const sorted = [...incidents].sort((a, b) => (a.status === b.status ? (a.reported_date < b.reported_date ? 1 : -1) : a.status === "open" ? -1 : 1));

  async function report(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.rpc("report_incident", {
      p_vehicle_id: vehicleId,
      p_type: type,
      p_description: description,
      p_flag: flag ?? undefined,
    });
    setBusy(false);
    if (error) return toast.error(friendlyDbError(error, "Could not report incident"));
    toast.success(flag ? `Incident reported and vehicle flagged as ${flag}` : "Incident reported");
    setDescription("");
    setOpen(false);
    onChange();
  }

  async function resolve(incident: Incident) {
    // A resolved theft usually means the car was found; ask instead of assuming.
    const markRecovered = isStolen && incident.incident_type === "Stolen"
      ? confirm("Mark this vehicle as recovered (clears the STOLEN flag)?")
      : false;
    setResolvingId(incident.id);
    const { error } = await supabase.rpc("resolve_incident", { p_incident_id: incident.id, p_mark_recovered: markRecovered });
    setResolvingId(null);
    if (error) return toast.error(friendlyDbError(error, "Could not resolve incident"));
    toast.success(markRecovered ? "Incident resolved, vehicle marked recovered" : "Incident resolved");
    onChange();
  }

  return (
    <div>
      {sorted.length ? (
        <ul className="space-y-2">
          {sorted.map((i) => {
            const isOpen = i.status === "open";
            return (
              <li key={i.id} className={`flex items-start gap-3 rounded-md border p-3 ${isOpen ? "border-destructive/25 bg-destructive/5" : "border-border bg-muted/40"}`}>
                {isOpen ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive"/> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary"/>}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">
                    {i.incident_type} <span className="ml-1 font-mono text-xs uppercase text-muted-foreground">{i.status} · {i.reported_date}</span>
                  </div>
                  {i.description && <p className="mt-1 text-xs text-muted-foreground">{i.description}</p>}
                </div>
                {canEdit && isOpen && (
                  <button onClick={() => resolve(i)} disabled={resolvingId === i.id}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium hover:bg-muted disabled:opacity-50">
                    {resolvingId === i.id ? <Loader2 className="h-3.5 w-3.5 animate-spin"/> : <CheckCircle2 className="h-3.5 w-3.5"/>} Resolve
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No incidents reported.</p>
      )}

      {canEdit && !open && (
        <button onClick={() => setOpen(true)} className="mt-3 inline-flex h-10 items-center gap-2 rounded-md border border-dashed border-border px-4 text-sm hover:border-primary/50 hover:bg-muted/40">
          <Plus className="h-4 w-4"/> Report incident
        </button>
      )}

      {canEdit && open && (
        <form onSubmit={report} className="mt-4 space-y-3 rounded-md border border-border p-4">
          <Field label="Type">
            <select value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>
              {incidentTypes.map((t) => <option key={t.label}>{t.label}</option>)}
            </select>
          </Field>
          <Field label="Description">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={1000}
              className={`${inputClass} h-auto py-2`} placeholder="What happened, where, case number…"/>
          </Field>
          {flag && (
            <p className="rounded-md bg-warning/15 px-3 py-2 text-xs text-warning-foreground">
              This will also flag the vehicle as <strong className="uppercase">{flag}</strong>. Public verification will show it.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-md border border-border px-4 text-sm hover:bg-muted">Cancel</button>
            <button type="submit" disabled={busy}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground hover:opacity-90 disabled:opacity-50">
              {busy && <Loader2 className="h-4 w-4 animate-spin"/>} Report
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
