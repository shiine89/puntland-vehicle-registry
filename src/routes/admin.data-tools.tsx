import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Database, History, Loader2, RectangleHorizontal, XCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Plate } from "@/components/brand/plate";
import { addExampleHistories, applyPlateChanges, loadDemoVehicles, planPlateChanges, type ToolLog } from "@/lib/data-tools";

export const Route = createFileRoute("/admin/data-tools")({ component: DataTools });

function DataTools() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const plan = useQuery({ queryKey: ["plate-plan"], queryFn: planPlateChanges, enabled: isAdmin });

  const refreshAll = () => qc.invalidateQueries();

  if (!isAdmin) {
    return <div className="p-4 sm:p-6 lg:p-8"><div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm">Admin access required.</div></div>;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Data tools</h1>
        <p className="text-sm text-muted-foreground">One-off maintenance for registry data. Every change is recorded in the audit log under your account.</p>
      </div>

      <Tool
        icon={<RectangleHorizontal className="h-5 w-5" />}
        title="Convert plates to 3 digits"
        description="Plates must be 1–3 letters followed by exactly 3 digits. Older plates keep their letters and their last 3 digits; if that plate is taken, the next free number is used. Printed certificates with the old plate must be reissued."
        actionLabel={plan.data?.length ? `Convert ${plan.data.length} plate${plan.data.length === 1 ? "" : "s"}` : "Nothing to convert"}
        disabled={!plan.data?.length}
        run={async () => {
          const log = await applyPlateChanges(plan.data ?? []);
          await plan.refetch();
          refreshAll();
          return log;
        }}
      >
        {plan.isLoading && <Loader2 className="h-5 w-5 animate-spin text-primary" aria-label="Loading" />}
        {plan.error && <p className="text-sm text-destructive">Could not load plates.</p>}
        {plan.data && plan.data.length === 0 && <p className="text-sm text-secondary">All plates already use the 3-digit format.</p>}
        {plan.data && plan.data.length > 0 && (
          <ul className="grid gap-2 sm:grid-cols-2">
            {plan.data.map((c) => (
              <li key={c.id} className="flex items-center gap-2 rounded-md border border-border p-2">
                <span className="font-mono text-xs text-muted-foreground line-through">{c.from}</span>
                <span aria-hidden>→</span>
                <Plate plate={c.to} size="sm" />
              </li>
            ))}
          </ul>
        )}
      </Tool>

      <Tool
        icon={<Database className="h-5 w-5" />}
        title="Add example vehicles"
        description="Adds 10 example vehicles (UW968, GW215, BS730, GK482, QR119, BT356, EY604, BD271, DH845, GW902) with owners from Garowe, Bosaso, Galkayo, Qardho, Burtinle, Eyl, Badhan and Dhahar and their full ownership chains. Plates that already exist are skipped. These appear in public verification."
        actionLabel="Add example vehicles"
        run={async () => {
          const log = await loadDemoVehicles();
          await plan.refetch();
          refreshAll();
          return log;
        }}
      />

      <Tool
        icon={<History className="h-5 w-5" />}
        title="Add example ownership history"
        description="Every vehicle that has only one owner gets two earlier example owners, so its history shows a full chain. The current owner does not change; the registration date moves back to the first example owner."
        actionLabel="Add example history"
        run={async () => {
          const log = await addExampleHistories();
          refreshAll();
          return log;
        }}
      />
    </div>
  );
}

function Tool({
  icon, title, description, actionLabel, disabled, run, children,
}: {
  icon: ReactNode; title: string; description: string; actionLabel: string; disabled?: boolean;
  run: () => Promise<ToolLog[]>; children?: ReactNode;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<ToolLog[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    setBusy(true);
    setError(null);
    try {
      setLog(await run());
    } catch (e) {
      setError((e as Error).message ?? "Failed");
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</div>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {children && <div className="mt-4">{children}</div>}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!confirming ? (
          <button type="button" disabled={disabled || busy} onClick={() => setConfirming(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50">
            {actionLabel}
          </button>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-warning-foreground"><AlertTriangle className="h-4 w-4 text-warning" /> This changes live data. Continue?</span>
            <button type="button" disabled={busy} onClick={go}
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground transition hover:opacity-90 disabled:opacity-50">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} Yes, run it
            </button>
            <button type="button" disabled={busy} onClick={() => setConfirming(false)} className="min-h-11 rounded-md border border-border px-4 text-sm hover:bg-muted">Cancel</button>
          </>
        )}
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      {log && (
        <ul className="mt-4 space-y-1 rounded-md bg-muted/40 p-3 font-mono text-xs" aria-live="polite">
          {log.map((l, i) => (
            <li key={i} className={`flex items-start gap-1.5 ${l.ok ? "" : "text-destructive"}`}>
              {l.ok ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary" /> : <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
              {l.text}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
