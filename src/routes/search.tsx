import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { publicSearchVehicles, type PublicVehicle } from "@/lib/public-search.functions";
import { Search, ArrowLeft, ShieldCheck, ShieldAlert, Loader2, BadgeCheck, Car } from "lucide-react";
import { Plate } from "@/components/brand/plate";
import { VehiclePicture } from "@/components/vehicle/vehicle-picture";
import { LanguageToggle } from "@/components/language-toggle";
import { useI18n, type Translate } from "@/lib/i18n/context";
import type { MessageKey } from "@/lib/i18n/messages";

export const Route = createFileRoute("/search")({
  // `?q=` is set by the QR code printed on registration certificates.
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = typeof search.q === "string" ? search.q.trim().slice(0, 64) : "";
    return q ? { q } : {};
  },
  component: SearchPage,
  head: () => ({
    meta: [
      { title: "Search a Vehicle — Puntland Vehicle Registry" },
      { name: "description", content: "Instantly verify whether a vehicle is officially registered in the Puntland Vehicle Registration System. Search by plate number, chassis / VIN, or engine number." },
      { property: "og:title", content: "Search a Vehicle — Puntland Vehicle Registry" },
      { property: "og:description", content: "Public vehicle verification portal for citizens, buyers, and law enforcement." },
    ],
  }),
});

function SearchPage() {
  const { t } = useI18n();
  const search = useServerFn(publicSearchVehicles);
  const { q: initialQ } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState(initialQ ?? "");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PublicVehicle[] | null>(null);
  // Keep the key, not the text, so a language switch re-translates it.
  const [error, setError] = useState<MessageKey | null>(null);

  const runSearch = useCallback(async (term: string) => {
    setError(null);
    setLoading(true);
    try {
      setResults(await search({ data: { q: term } }));
    } catch (err) {
      console.error(err);
      setError("search.errService");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [search]);

  // Opening a QR link verifies immediately, without an extra click.
  useEffect(() => {
    if (initialQ && initialQ.length >= 3) runSearch(initialQ);
  }, [initialQ, runSearch]);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    if (!term) { setError("search.errEmpty"); return; }
    if (term.length < 3) { setError("search.errShort"); return; }
    if (term === initialQ) { runSearch(term); return; }
    // Keep the URL shareable; the effect above runs the search.
    navigate({ search: { q: term }, replace: true });
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-background/95 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4"/> {t("nav.home")}
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 font-mono text-[11px] text-muted-foreground sm:flex">
              <BadgeCheck className="h-4 w-4 text-primary"/> {t("search.badge")}
            </div>
            <LanguageToggle/>
          </div>
        </div>
      </header>

      <div className="hero-mesh border-b border-border">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs font-mono text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary"/> {t("search.official")}
          </div>
          <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">{t("search.title")}</h1>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">{t("search.subtitle")}</p>

          <form onSubmit={onSearch} className="mt-8 glass rounded-2xl p-2 sm:p-3 flex flex-col sm:flex-row gap-2 shadow-xl text-left transition-shadow focus-within:shadow-2xl focus-within:ring-2 focus-within:ring-primary/30">
            <div className="flex-1 flex items-center gap-2 px-3">
              <Search className="h-5 w-5 text-muted-foreground shrink-0"/>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("search.placeholder")}
                className="w-full h-12 bg-transparent outline-none text-base uppercase placeholder:normal-case placeholder:text-muted-foreground/70"
                aria-label={t("search.aria")}
                aria-invalid={!!error && error !== "search.errService"}
                autoFocus
              />
            </div>
            <button
              disabled={loading}
              className="h-12 px-6 rounded-lg bg-primary text-primary-foreground font-medium disabled:opacity-60 inline-flex items-center justify-center gap-2 transition hover:opacity-90 active:scale-[0.98]"
            >
              {loading ? (<><Loader2 className="h-4 w-4 animate-spin"/> {t("search.searching")}</>) : t("search.button")}
            </button>
          </form>
          {error && <p role="alert" className="mt-3 text-sm text-destructive animate-fade-up">{t(error)}</p>}
          <p className="mt-4 text-[11px] font-mono text-muted-foreground">{t("search.hint")}</p>
        </div>
      </div>

      <main className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-8 sm:py-10 flex-1" aria-live="polite" aria-busy={loading}>
        {loading && <LoadingState label={t("search.loading")}/>}
        {!loading && results === null && <EmptyState text={t("search.empty")}/>}
        {!loading && results && results.length === 0 && !error && <NotFound t={t}/>}
        {!loading && results && results.length > 0 && (
          <>
            <div className="mb-4 text-xs font-mono text-muted-foreground uppercase tracking-wider">
              {results.length === 1 ? t("search.recordsOne") : t("search.recordsMany", { n: results.length })}
            </div>
            <div className="space-y-4">
              {results.map((v, i) => <VehicleCard key={v.id} v={v} t={t} index={i}/>)}
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-border py-6">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center text-[11px] font-mono text-muted-foreground">{t("search.footer")}</div>
      </footer>
    </div>
  );
}

// Shaped like the result card so the page doesn't jump when results arrive.
function LoadingState({ label }: { label: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card" role="status">
      <span className="sr-only">{label}</span>
      <div className="h-11 animate-pulse bg-muted/60"/>
      <div className="space-y-3 p-6">
        <div className="h-14 w-56 animate-pulse rounded-lg bg-muted"/>
        <div className="h-4 w-40 animate-pulse rounded bg-muted"/>
        <div className="grid gap-3 pt-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-5 animate-pulse rounded bg-muted"/>)}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="text-center py-16">
      <Car className="h-10 w-10 mx-auto text-muted-foreground/60"/>
      <p className="mt-3 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

function NotFound({ t }: { t: Translate }) {
  return (
    <div className="animate-fade-up rounded-2xl border border-border bg-card p-10 text-center">
      <ShieldAlert className="h-10 w-10 text-warning mx-auto"/>
      <h3 className="mt-4 text-lg font-semibold">{t("search.notFoundTitle")}</h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-md mx-auto">{t("search.notFoundBody")}</p>
    </div>
  );
}

function statusStyle(v: PublicVehicle, t: Translate) {
  const flags = [v.blacklisted && t("flag.blacklisted"), v.stolen && t("flag.stolen"), v.wanted && t("flag.wanted")].filter(Boolean) as string[];
  if (flags.length) return { tone: "danger" as const, label: flags.join(" · ") };
  // Status is only updated on renewal, so check the date itself too.
  if (v.expiry_date && v.expiry_date < new Date().toISOString().slice(0, 10)) return { tone: "warn" as const, label: t("status.expired") };
  if (v.status === "active") return { tone: "ok" as const, label: t("status.active") };
  if (v.status === "expired") return { tone: "warn" as const, label: t("status.expired") };
  if (v.status === "suspended") return { tone: "warn" as const, label: t("status.suspended") };
  return { tone: "warn" as const, label: v.status.toUpperCase() };
}

function VehicleCard({ v, t, index }: { v: PublicVehicle; t: Translate; index: number }) {
  const s = statusStyle(v, t);
  const toneCls = s.tone === "ok"
    ? "bg-secondary/15 text-secondary border-secondary/30"
    : s.tone === "warn"
      ? "bg-warning/15 text-warning border-warning/30"
      : "bg-destructive/15 text-destructive border-destructive/30";
  // ISO dates (YYYY-MM-DD): unambiguous in both languages, unlike 7/9 vs 09/07.
  const fmt = (d: string) => d.slice(0, 10);
  return (
    <div className="animate-fade-up overflow-hidden rounded-2xl border border-border bg-card shadow-sm" style={{ animationDelay: `${index * 50}ms` }}>
      <div className={`px-6 py-3 border-b flex items-center gap-2 text-xs font-mono font-medium ${toneCls}`}>
        {s.tone === "ok" ? <ShieldCheck className="h-4 w-4 shrink-0"/> : <ShieldAlert className="h-4 w-4 shrink-0"/>}
        {s.label}
      </div>

      <div className="p-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-border">
        <div className="min-w-0">
          <div className="font-mono text-[11px] text-muted-foreground uppercase tracking-wider">{t("field.plate")}</div>
          <Plate plate={v.plate_number} size="lg" className="mt-2"/>
          <div className="mt-3 text-sm text-muted-foreground">
            {[v.year, v.manufacturer, v.model].filter(Boolean).join(" · ")}
            {v.color ? ` · ${v.color}` : ""}
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:items-end sm:text-right">
          <VehiclePicture type={v.vehicle_type} make={v.manufacturer} model={v.model} color={v.color} className="aspect-video w-60" illustrationClassName="h-16 w-32"/>
          <div className="font-mono text-[11px] text-muted-foreground uppercase tracking-wider">{t("field.registered")}</div>
          <div className="text-sm font-medium mt-1">{fmt(v.registration_date)}</div>
        </div>
      </div>

      <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-3 p-6 text-sm">
        <Row k={t("field.type")} val={v.vehicle_type}/>
        <Row k={t("field.make")} val={v.manufacturer ?? "—"}/>
        <Row k={t("field.model")} val={v.model ?? "—"}/>
        <Row k={t("field.year")} val={v.year ?? "—"}/>
        <Row k={t("field.color")} val={v.color ?? "—"}/>
        <Row k={t("field.chassis")} val={<span className="font-mono">{v.chassis_masked}</span>}/>
        <Row k={t("field.validUntil")} val={v.expiry_date ? fmt(v.expiry_date) : "—"}/>
        <Row k={t("field.authority")} val={t("authority.name")}/>
      </dl>

      <div className="px-6 py-3 bg-muted/30 border-t border-border text-[11px] font-mono text-muted-foreground flex items-center gap-2">
        <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary"/>
        {t("search.verified")}
      </div>
    </div>
  );
}

function Row({ k, val }: { k: string; val: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border/50 pb-2 last:border-0">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="text-right font-medium">{val}</dd>
    </div>
  );
}
