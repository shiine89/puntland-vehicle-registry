import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { publicRegistryStats } from "@/lib/public-search.functions";
import { Search, ShieldCheck, ArrowRightLeft, AlertTriangle, FileCheck2, Lock, ArrowRight, Car } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { LanguageToggle } from "@/components/language-toggle";
import { useI18n } from "@/lib/i18n/context";
import type { MessageKey } from "@/lib/i18n/messages";
import { useCountUp } from "@/hooks/use-count-up";

export const Route = createFileRoute("/")({ component: Landing });

function useStats() {
  const fetchStats = useServerFn(publicRegistryStats);
  return useQuery({
    queryKey: ["landing-stats"],
    queryFn: () => fetchStats(),
    refetchInterval: 15000,
  });
}

const btn = "inline-flex min-h-11 items-center gap-2 rounded-md px-5 font-medium transition duration-150 active:scale-[0.98]";

function Landing() {
  const { t } = useI18n();
  const { data: stats, isLoading } = useStats();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/70 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Logo subtitle={t("brand.official")} className="[&>span:last-child]:hidden sm:[&>span:last-child]:block"/>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            <LanguageToggle/>
            <Link to="/search" className="hidden min-h-11 items-center rounded-md px-3 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground sm:inline-flex">{t("nav.search")}</Link>
            <Link to="/auth" className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90 active:scale-[0.98]">{t("nav.adminLogin")}</Link>
          </nav>
        </div>
      </header>

      <section className="hero-mesh">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2">
          <div className="animate-fade-up">
            <div className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-secondary"/> {t("hero.badge")}
            </div>
            <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {t("hero.title1")}<br/>{t("hero.title2")}
            </h1>
            <p className="mt-5 max-w-lg font-display text-lg text-muted-foreground">{t("hero.subtitle")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/search" className={`${btn} bg-primary text-primary-foreground hover:opacity-90`}>
                <Search className="h-4 w-4"/> {t("hero.search")}
              </Link>
              <Link to="/auth" className={`${btn} bg-secondary text-secondary-foreground hover:opacity-90`}>
                <Car className="h-4 w-4"/> {t("hero.register")}
              </Link>
              <Link to="/auth" className={`${btn} border border-border hover:bg-muted`}>
                <Lock className="h-4 w-4"/> {t("nav.adminLogin")}
              </Link>
            </div>
          </div>
          <div className="glass animate-fade-up rounded-2xl p-6 shadow-xl [animation-delay:80ms]">
            <div className="grid grid-cols-2 gap-4">
              <Stat label={t("stats.vehicles")} value={stats?.vehicles} loading={isLoading} tone="text-primary"/>
              <Stat label={t("stats.owners")} value={stats?.owners} loading={isLoading} tone="text-secondary"/>
              <Stat label={t("stats.transfers")} value={stats?.transfers} loading={isLoading} tone="text-accent-foreground"/>
              <Stat label={t("stats.flagged")} value={stats?.flagged} loading={isLoading} tone="text-destructive"/>
            </div>
            <div className="mt-5 rounded-lg bg-muted/50 p-4 font-mono text-xs text-muted-foreground">{t("stats.note")}</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="text-center text-3xl font-bold tracking-tight">{t("features.title")}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">{t("features.subtitle")}</p>
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.key} className="group hover-lift rounded-xl border border-border/70 bg-card p-6 hover:border-primary/40">
              <div className="gov-gradient flex h-10 w-10 items-center justify-center rounded-md text-white transition-transform duration-200 group-hover:scale-110">
                <f.icon className="h-5 w-5"/>
              </div>
              <h3 className="mt-4 font-semibold">{t(`${f.key}.title` as MessageKey)}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{t(`${f.key}.desc` as MessageKey)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight">{t("how.title")}</h2>
          <ol className="mt-12 grid gap-4 md:grid-cols-4">
            {steps.map((key, i) => (
              <li key={key} className="relative rounded-xl border border-border bg-card p-6">
                <div className="font-mono text-xs text-primary">{t("how.step")} {String(i + 1).padStart(2, "0")}</div>
                <h3 className="mt-2 font-semibold">{t(`${key}.title` as MessageKey)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t(`${key}.desc` as MessageKey)}</p>
                {i < steps.length - 1 && <ArrowRight className="absolute -right-3 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-border md:block" aria-hidden/>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark className="h-9 w-9"/>
              <div>
                <div className="font-semibold">{t("footer.gov")}</div>
                <div className="text-xs text-muted-foreground">{t("footer.ministry")}</div>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{t("footer.about")}</p>
          </div>
          <div>
            <div className="mb-3 text-sm font-semibold">{t("footer.quick")}</div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/search" className="transition-colors hover:text-foreground">{t("footer.verify")}</Link></li>
              <li><Link to="/auth" className="transition-colors hover:text-foreground">{t("footer.officer")}</Link></li>
            </ul>
          </div>
          <div>
            <div className="mb-3 text-sm font-semibold">{t("footer.contact")}</div>
            <p className="text-sm text-muted-foreground">Garowe, Puntland<br/>support@puntlandreg.so</p>
          </div>
        </div>
        <div className="border-t border-border py-6 text-center font-mono text-xs text-muted-foreground">
          © {new Date().getFullYear()} PUNTLAND VEHICLE REGISTRY · {t("footer.rights")}
        </div>
      </footer>
    </div>
  );
}

function Stat({ label, value, loading, tone }: { label: string; value: number | undefined; loading: boolean; tone: string }) {
  const shown = useCountUp(value ?? 0);
  return (
    <div className="rounded-xl border border-border/60 bg-background/60 p-5">
      <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      {loading ? (
        <div className="mt-3 h-9 w-16 animate-pulse rounded bg-muted" aria-hidden/>
      ) : (
        <div className={`mt-2 font-display text-4xl font-bold tabular-nums ${tone}`}>{shown.toLocaleString()}</div>
      )}
    </div>
  );
}

const features = [
  { key: "f1", icon: FileCheck2 },
  { key: "f2", icon: ArrowRightLeft },
  { key: "f3", icon: Search },
  { key: "f4", icon: ShieldCheck },
  { key: "f5", icon: AlertTriangle },
  { key: "f6", icon: Lock },
] as const;

const steps = ["s1", "s2", "s3", "s4"] as const;
