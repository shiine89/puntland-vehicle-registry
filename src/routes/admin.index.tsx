import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Car, Users, ArrowRightLeft, AlertTriangle, TrendingUp, Plus, CalendarClock } from "lucide-react";
import { expiryBadge } from "@/lib/vehicle-options";
import { useI18n } from "@/lib/i18n/context";
import { useCountUp } from "@/hooks/use-count-up";
import type { LucideIcon } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, LineChart, Line } from "recharts";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const today = new Date().toISOString().slice(0, 10);
      const [total, todayReg, active, sold, flagged, byType, vehicles, transfers] = await Promise.all([
        supabase.from("vehicles").select("*", { count: "exact", head: true }),
        supabase.from("vehicles").select("*", { count: "exact", head: true }).eq("registration_date", today),
        supabase.from("vehicles").select("*", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("vehicles").select("*", { count: "exact", head: true }).eq("status", "sold"),
        supabase.from("vehicles").select("*", { count: "exact", head: true }).or("blacklisted.eq.true,stolen.eq.true,wanted.eq.true"),
        supabase.from("vehicles").select("vehicle_type"),
        supabase.from("vehicles").select("registration_date"),
        supabase.from("ownership_history").select("transfer_date"),
      ]);
      // monthly registrations
      const monthly: Record<string, number> = {};
      (vehicles.data ?? []).forEach((v: any) => {
        const k = (v.registration_date ?? "").slice(0, 7);
        if (k) monthly[k] = (monthly[k] ?? 0) + 1;
      });
      const monthlyArr = Object.entries(monthly).sort().map(([month, count]) => ({ month, count }));
      // pie
      const typeCount: Record<string, number> = {};
      (byType.data ?? []).forEach((v: any) => typeCount[v.vehicle_type] = (typeCount[v.vehicle_type] ?? 0) + 1);
      const typeArr = Object.entries(typeCount).map(([name, value]) => ({ name, value }));
      // transfers over time
      const tByMonth: Record<string, number> = {};
      (transfers.data ?? []).forEach((t: any) => {
        const k = (t.transfer_date ?? "").slice(0, 7);
        if (k) tByMonth[k] = (tByMonth[k] ?? 0) + 1;
      });
      const transferArr = Object.entries(tByMonth).sort().map(([month, count]) => ({ month, count }));
      return {
        total: total.count ?? 0,
        today: todayReg.count ?? 0,
        active: active.count ?? 0,
        sold: sold.count ?? 0,
        flagged: flagged.count ?? 0,
        monthlyArr, typeArr, transferArr,
      };
    },
  });
}

const PIE_COLORS = ["#0057B8", "#008A5A", "#FFB400", "#DC2626", "#7C3AED", "#0891B2"];

// Registrations already expired or expiring within 30 days, soonest first.
function useExpiring() {
  return useQuery({
    queryKey: ["dashboard-expiring"],
    queryFn: async () => {
      const limit = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
      const { data, error } = await supabase
        .from("vehicles")
        .select("id, plate_number, manufacturer, model, expiry_date")
        .not("expiry_date", "is", null)
        .lte("expiry_date", limit)
        .order("expiry_date", { ascending: true })
        .limit(10);
      if (error) throw error;
      return data ?? [];
    },
  });
}

function Dashboard() {
  const { t } = useI18n();
  const { data, isLoading } = useDashboard();
  const { data: expiring, isLoading: expiringLoading } = useExpiring();
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("admin.dashboard")}</h1>
          <p className="text-sm text-muted-foreground">{t("dash.subtitle")}</p>
        </div>
        <Link to="/admin/vehicles/new" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90 active:scale-[0.98]"><Plus className="h-4 w-4"/> {t("dash.register")}</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Kpi icon={Car} label={t("dash.total")} value={data?.total ?? 0} loading={isLoading} tone="primary"/>
        <Kpi icon={TrendingUp} label={t("dash.today")} value={data?.today ?? 0} loading={isLoading} tone="secondary"/>
        <Kpi icon={ArrowRightLeft} label={t("dash.active")} value={data?.active ?? 0} loading={isLoading} tone="secondary"/>
        <Kpi icon={Users} label={t("dash.sold")} value={data?.sold ?? 0} loading={isLoading} tone="accent"/>
        <Kpi icon={AlertTriangle} label={t("dash.flagged")} value={data?.flagged ?? 0} loading={isLoading} tone="destructive"/>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold">{t("dash.monthly")}</h2>
          <div className="h-64 mt-4">
            <ResponsiveContainer>
              <BarChart data={data?.monthlyArr ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                <XAxis dataKey="month" tick={{ fontSize: 12 }}/>
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }}/>
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)" }}/>
                <Bar dataKey="count" fill="#0057B8" radius={[6,6,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold">{t("dash.byType")}</h2>
          <div className="h-64 mt-4">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={data?.typeArr ?? []} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={2}>
                  {(data?.typeArr ?? []).map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]}/>)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)" }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold flex items-center gap-2"><CalendarClock className="h-4 w-4 text-warning"/> {t("dash.expiringTitle")}</h2>
        {expiringLoading ? (
          <div className="mt-4 space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-10 animate-pulse rounded-md bg-muted"/>)}</div>
        ) : expiring && expiring.length > 0 ? (
          <ul className="mt-4 divide-y divide-border">
            {expiring.map((v) => {
              const b = expiryBadge(v.expiry_date, t);
              return (
                <li key={v.id}>
                  <Link to="/admin/vehicles/$id" params={{ id: v.id }} className="flex items-center justify-between gap-3 rounded-md px-2 py-2.5 text-sm transition-colors hover:bg-muted/50">
                    <span><span className="font-mono font-medium">{v.plate_number}</span> <span className="text-muted-foreground">{v.manufacturer} {v.model}</span></span>
                    <span className={`text-xs font-medium ${b.tone === "danger" ? "text-destructive" : "text-warning-foreground"}`}>{b.text}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">{t("dash.expiringNone")}</p>
        )}
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold">{t("dash.transfers")}</h2>
        <div className="h-56 mt-4">
          <ResponsiveContainer>
            <LineChart data={data?.transferArr ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
              <XAxis dataKey="month" tick={{ fontSize: 12 }}/>
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }}/>
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)" }}/>
              <Line type="monotone" dataKey="count" stroke="#008A5A" strokeWidth={2} dot={{ r: 3 }}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

const toneMap: Record<string, string> = {
  primary: "bg-primary/10 text-primary",
  secondary: "bg-secondary/15 text-secondary",
  accent: "bg-accent/25 text-accent-foreground",
  destructive: "bg-destructive/10 text-destructive",
};

function Kpi({ icon: Icon, label, value, tone, loading }: { icon: LucideIcon; label: string; value: number; tone: keyof typeof toneMap; loading: boolean }) {
  const shown = useCountUp(value);
  return (
    <div className="hover-lift rounded-xl border border-border bg-card p-4">
      <div className={`h-9 w-9 rounded-md flex items-center justify-center ${toneMap[tone]}`}><Icon className="h-5 w-5"/></div>
      <div className="mt-3 text-xs uppercase tracking-wider text-muted-foreground font-mono">{label}</div>
      {loading
        ? <div className="mt-2 h-7 w-12 animate-pulse rounded bg-muted" aria-hidden/>
        : <div className="text-2xl font-bold mt-1 tabular-nums">{shown.toLocaleString()}</div>}
    </div>
  );
}
