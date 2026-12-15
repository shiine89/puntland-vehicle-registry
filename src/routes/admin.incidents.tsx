import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { friendlyDbError } from "@/lib/db-errors";

export const Route = createFileRoute("/admin/incidents")({ component: Incidents });

const filters = ["open", "resolved", "all"] as const;
type Filter = (typeof filters)[number];

function Incidents() {
  const { isStaff } = useAuth();
  const [filter, setFilter] = useState<Filter>("open");
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["incidents"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("incidents")
        .select("*, vehicle:vehicles(plate_number, model, manufacturer)")
        .order("reported_date", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const rows = (data ?? []).filter((i) => filter === "all" || i.status === filter);
  const count = (f: Filter) => (data ?? []).filter((i) => f === "all" || i.status === f).length;

  async function resolve(id: string) {
    setResolvingId(id);
    const { error } = await supabase.rpc("resolve_incident", { p_incident_id: id });
    setResolvingId(null);
    if (error) return toast.error(friendlyDbError(error, "Could not resolve incident"));
    toast.success("Incident resolved");
    refetch();
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Incidents</h1>
        <p className="text-sm text-muted-foreground">Report new incidents from the vehicle's page.</p>
      </div>

      <div role="tablist" aria-label="Filter incidents" className="inline-flex rounded-lg border border-border bg-card p-1">
        {filters.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)}
            className={`h-9 rounded-md px-4 text-sm capitalize transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            {f} <span className="ml-1 font-mono text-xs opacity-80">{count(f)}</span>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card relative overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground font-mono">
            <tr>
              <th className="text-left px-4 py-3">Date</th>
              <th className="text-left px-4 py-3">Plate</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Description</th>
              {isStaff && <th className="text-right px-4 py-3"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={6} className="py-10 text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin text-primary" aria-label="Loading"/></td></tr>
            )}
            {error && (
              <tr><td colSpan={6} className="py-10 text-center text-destructive">Incidents could not be loaded.</td></tr>
            )}
            {rows.map((i) => (
              <tr key={i.id} className="border-t border-border transition-colors hover:bg-muted/30">
                <td className="px-4 py-3 text-muted-foreground">{i.reported_date}</td>
                <td className="px-4 py-3">
                  <Link to="/admin/vehicles/$id" params={{ id: i.vehicle_id }} className="font-mono font-medium text-primary hover:underline">{i.vehicle?.plate_number}</Link>
                </td>
                <td className="px-4 py-3">{i.incident_type}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs ${i.status === "open" ? "bg-destructive/10 text-destructive" : "bg-secondary/15 text-secondary"}`}>{i.status}</span></td>
                <td className="px-4 py-3 text-muted-foreground max-w-md truncate">{i.description}</td>
                {isStaff && (
                  <td className="px-4 py-3 text-right">
                    {i.status === "open" && (
                      <button onClick={() => resolve(i.id)} disabled={resolvingId === i.id}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium hover:bg-muted disabled:opacity-50">
                        {resolvingId === i.id ? <Loader2 className="h-3.5 w-3.5 animate-spin"/> : <CheckCircle2 className="h-3.5 w-3.5"/>} Resolve
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {!isLoading && !error && rows.length === 0 && (
              <tr><td colSpan={6} className="text-center py-10 text-muted-foreground"><AlertTriangle className="h-8 w-8 mx-auto mb-2"/>No {filter === "all" ? "" : filter} incidents.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
