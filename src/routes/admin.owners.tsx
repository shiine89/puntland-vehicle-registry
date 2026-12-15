import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useMemo, useRef, useState } from "react";
import { Search, User, Pencil } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { OwnerEditForm } from "@/components/owner-edit-form";

export const Route = createFileRoute("/admin/owners")({ component: OwnersPage });

function OwnersPage() {
  const [q, setQ] = useState("");
  const { isStaff } = useAuth();
  // Keep the id, not a copy, so the panel shows fresh data after an edit.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const { data, refetch } = useQuery({
    queryKey: ["owners"],
    queryFn: async () => {
      const { data } = await supabase.from("owners").select("*, vehicles:vehicles!vehicles_current_owner_id_fkey(id, plate_number, model, manufacturer)").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const selected = useMemo(() => (data ?? []).find((o: any) => o.id === selectedId) ?? null, [data, selectedId]);

  function select(id: string) {
    setSelectedId(id);
    setEditing(false);
    // Below lg the profile sits under the table; bring it into view.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
    }
  }

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return data ?? [];
    return (data ?? []).filter((o: any) =>
      o.full_name.toLowerCase().includes(t) || o.national_id?.toLowerCase().includes(t) ||
      o.phone.toLowerCase().includes(t) || o.district?.toLowerCase().includes(t)
    );
  }, [data, q]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <h1 className="text-2xl font-bold">Owners</h1>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-border bg-card relative overflow-x-auto">
          <div className="p-4 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
              <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search name, ID, phone, district…" className="w-full h-10 rounded-md border border-border bg-background pl-10 pr-3 outline-none focus:ring-2 focus:ring-primary/40"/>
            </div>
          </div>
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground font-mono">
              <tr>
                <th className="text-left px-4 py-3">Name</th>
                <th className="text-left px-4 py-3">Phone</th>
                <th className="text-left px-4 py-3">District</th>
                <th className="text-right px-4 py-3">Vehicles</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o: any) => (
                <tr key={o.id} onClick={()=>select(o.id)} onKeyDown={(e)=>{ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(o.id); } }}
                  tabIndex={0} aria-selected={o.id === selectedId}
                  className={`cursor-pointer border-t border-border transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none ${o.id === selectedId ? "bg-primary/5" : ""}`}>
                  <td className="px-4 py-3 font-medium">{o.full_name}</td>
                  <td className="px-4 py-3 font-mono">{o.phone}</td>
                  <td className="px-4 py-3">{o.district ?? "—"}</td>
                  <td className="px-4 py-3 text-right">{o.vehicles?.length ?? 0}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={4} className="text-center py-10 text-muted-foreground">No owners.</td></tr>}
            </tbody>
          </table>
        </div>
        <div ref={panelRef} className="scroll-mt-16 rounded-xl border border-border bg-card p-5">
          {!selected ? (
            <div className="text-center py-16 text-muted-foreground">
              <User className="h-10 w-10 mx-auto mb-3"/>
              <p className="text-sm">Select an owner to view details</p>
            </div>
          ) : editing ? (
            <div>
              <div className="text-xs font-mono uppercase text-muted-foreground mb-3">Edit owner</div>
              <OwnerEditForm key={selected.id} owner={selected} onDone={(saved) => { setEditing(false); if (saved) refetch(); }}/>
            </div>
          ) : (
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-mono uppercase text-muted-foreground">Owner profile</div>
                  <h2 className="text-xl font-bold mt-1">{selected.full_name}</h2>
                </div>
                {isStaff && (
                  <button onClick={() => setEditing(true)} aria-label={`Edit ${selected.full_name}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-sm hover:bg-muted">
                    <Pencil className="h-3.5 w-3.5"/> Edit
                  </button>
                )}
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                <Row k="National ID" v={selected.national_id}/>
                <Row k="Phone" v={selected.phone}/>
                <Row k="Alt phone" v={selected.alt_phone}/>
                <Row k="Email" v={selected.email}/>
                <Row k="Occupation" v={selected.occupation}/>
                <Row k="District" v={selected.district}/>
                <Row k="City" v={selected.city}/>
                <Row k="Address" v={selected.address}/>
              </dl>
              <div className="mt-5 text-xs font-mono uppercase text-muted-foreground">Vehicles ({selected.vehicles?.length ?? 0})</div>
              <ul className="mt-2 space-y-2">
                {(selected.vehicles ?? []).map((v: any) => (
                  <li key={v.id} className="p-2 rounded-md bg-muted/50 text-sm flex justify-between">
                    <span className="font-mono">{v.plate_number}</span>
                    <span className="text-muted-foreground">{v.manufacturer} {v.model}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
const Row = ({ k, v }: any) => <div className="flex justify-between border-b border-border/40 py-1.5"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v || "—"}</dd></div>;
