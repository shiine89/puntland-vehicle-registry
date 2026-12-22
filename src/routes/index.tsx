import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  Search, ShieldCheck, AlertTriangle, FileCheck2, ArrowRight, Car, History, Images, BellRing, Languages, MapPin, ScanLine,
} from "lucide-react";
import { publicRegistryStats } from "@/lib/public-search.functions";
import { Logo, LogoMark } from "@/components/brand/logo";
import { LanguageToggle } from "@/components/language-toggle";
import { Hero3D } from "@/components/home/hero-3d";
import { Reveal } from "@/components/home/reveal";
import { useI18n } from "@/lib/i18n/context";
import type { MessageKey } from "@/lib/i18n/messages";
import { useCountUp } from "@/hooks/use-count-up";

export const Route = createFileRoute("/")({ component: Landing });

function useStats() {
  const fetchStats = useServerFn(publicRegistryStats);
  return useQuery({ queryKey: ["landing-stats"], queryFn: () => fetchStats(), refetchInterval: 15000 });
}

const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 font-medium transition duration-150 active:scale-[0.98]";

const features = [
  { key: "f1", icon: FileCheck2 },
  { key: "f2", icon: History, isNew: true },
  { key: "f3", icon: ScanLine },
  { key: "f4", icon: AlertTriangle },
  { key: "f5", icon: Images, isNew: true },
  { key: "f6", icon: BellRing, isNew: true },
  { key: "f7", icon: Languages, isNew: true },
  { key: "f8", icon: ShieldCheck },
] as const;

const steps = ["s1", "s2", "s3", "s4"] as const;
const cities = ["Garowe", "Bosaso", "Galkayo", "Qardho", "Burtinle", "Eyl", "Badhan", "Dhahar"];

function Landing() {
  const { t } = useI18n();
  const { data: stats, isLoading } = useStats();

  return (
    <div className="min-h-screen overflow-x-clip">
      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Logo subtitle={t("brand.official")} className="[&>span:last-child]:hidden sm:[&>span:last-child]:block" />
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main">
            <a href="#features" className="hidden min-h-11 items-center rounded-md px-3 text-sm font-medium text-foreground/75 transition-colors hover:bg-muted hover:text-foreground lg:inline-flex">{t("nav.features")}</a>
            <a href="#how" className="hidden min-h-11 items-center rounded-md px-3 text-sm font-medium text-foreground/75 transition-colors hover:bg-muted hover:text-foreground lg:inline-flex">{t("nav.how")}</a>
            <Link to="/search" className="hidden min-h-11 items-center rounded-md px-3 text-sm font-medium text-foreground/75 transition-colors hover:bg-muted hover:text-foreground md:inline-flex">{t("nav.search")}</Link>
            <LanguageToggle />
            <Link to="/auth" className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90 active:scale-[0.98]">{t("nav.adminLogin")}</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="hero-mesh relative">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_1fr]">
          <div className="animate-fade-up">
            <div className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-secondary" /> {t("hero.badge")}
            </div>
            <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {t("hero.title1")}
              <br />
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">{t("hero.title2")}</span>
            </h1>
            <p className="mt-5 max-w-xl font-display text-lg text-muted-foreground">{t("hero.subtitle")}</p>

            <QuickVerify className="mt-8 max-w-xl" />

            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/auth" className={`${btn} bg-secondary text-secondary-foreground hover:opacity-90`}>
                <Car className="h-4 w-4" /> {t("hero.register")}
              </Link>
              <Link to="/search" className={`${btn} border border-border bg-background/50 hover:bg-muted`}>
                <Search className="h-4 w-4" /> {t("hero.search")}
              </Link>
            </div>
            <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
              <LogoMark className="h-4 w-4" /> {t("hero.trust")}
            </p>
          </div>
          <div className="animate-fade-up [animation-delay:120ms]">
            <Hero3D />
          </div>
        </div>
      </section>

      {/* Live stats */}
      <section className="border-y border-border bg-card/60">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden px-4 sm:px-6 md:grid-cols-4">
          <Stat label={t("stats.vehicles")} value={stats?.vehicles} loading={isLoading} tone="text-primary" />
          <Stat label={t("stats.owners")} value={stats?.owners} loading={isLoading} tone="text-secondary" />
          <Stat label={t("stats.transfers")} value={stats?.transfers} loading={isLoading} tone="text-accent-foreground" />
          <Stat label={t("stats.flagged")} value={stats?.flagged} loading={isLoading} tone="text-destructive" />
        </div>
        <p className="pb-4 text-center font-mono text-[11px] text-muted-foreground">{t("stats.note")}</p>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <Reveal>
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">{t("features.title")}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">{t("features.subtitle")}</p>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <Reveal key={f.key} delay={(i % 4) * 70}>
              <article className="group hover-lift relative h-full overflow-hidden rounded-xl border border-border/70 bg-card p-6 hover:border-primary/40">
                <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" aria-hidden />
                <div className="flex items-start justify-between">
                  <div className="gov-gradient flex h-11 w-11 items-center justify-center rounded-lg text-white shadow-md transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110">
                    <f.icon className="h-5 w-5" />
                  </div>
                  {"isNew" in f && f.isNew && (
                    <span className="rounded-full bg-accent/25 px-2 py-0.5 text-[10px] font-bold uppercase text-accent-foreground">{t("features.new")}</span>
                  )}
                </div>
                <h3 className="mt-4 font-semibold">{t(`${f.key}.title` as MessageKey)}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{t(`${f.key}.desc` as MessageKey)}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Coverage */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <Reveal className="flex flex-col items-center gap-6 text-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("cities.title")}</h2>
              <p className="mt-2 text-muted-foreground">{t("cities.subtitle")}</p>
            </div>
            <ul className="flex flex-wrap justify-center gap-2">
              {cities.map((c, i) => (
                <li key={c} className="animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-medium transition-colors hover:border-primary/40 hover:text-primary">
                    <MapPin className="h-3.5 w-3.5 text-primary" /> {c}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <Reveal>
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">{t("how.title")}</h2>
        </Reveal>
        <div className="relative mt-12">
        <div className="absolute left-0 right-0 top-9 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block" aria-hidden />
        <ol className="relative grid gap-4 md:grid-cols-4">
          {steps.map((key, i) => (
            <Reveal as="li" key={key} delay={i * 90} className="relative h-full rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary font-mono text-xs font-bold text-primary-foreground ring-4 ring-background">
                  {i + 1}
                </div>
                <div className="mt-3 font-mono text-[11px] text-primary">{t("how.step")} {String(i + 1).padStart(2, "0")}</div>
                <h3 className="mt-1 font-semibold">{t(`${key}.title` as MessageKey)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t(`${key}.desc` as MessageKey)}</p>
            </Reveal>
          ))}
        </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 sm:px-6">
        <Reveal>
          <div className="gov-gradient relative mx-auto max-w-5xl overflow-hidden rounded-3xl px-6 py-12 text-white shadow-2xl sm:px-12">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" aria-hidden />
            <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">{t("cta.title")}</h2>
                <p className="mt-3 text-white/85">{t("cta.body")}</p>
              </div>
              <QuickVerify inverted />
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark className="h-9 w-9" />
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
              <li><Link to="/credits" className="transition-colors hover:text-foreground">{t("photo.credits")}</Link></li>
            </ul>
          </div>
          <div>
            <div className="mb-3 text-sm font-semibold">{t("footer.contact")}</div>
            <p className="text-sm text-muted-foreground">Garowe, Puntland<br />support@puntlandreg.so</p>
          </div>
        </div>
        <div className="border-t border-border py-6 text-center font-mono text-xs text-muted-foreground">
          © {new Date().getFullYear()} PUNTLAND VEHICLE REGISTRY · {t("footer.rights")}
        </div>
      </footer>
    </div>
  );
}

/** Plate input that jumps straight to the public verification page. */
function QuickVerify({ className, inverted }: { className?: string; inverted?: boolean }) {
  const { t } = useI18n();
  const nav = useNavigate();
  const [plate, setPlate] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = plate.trim();
    nav({ to: "/search", search: q.length >= 3 ? { q } : {} });
  }

  return (
    <form onSubmit={submit} className={`flex gap-2 rounded-xl p-1.5 shadow-lg transition-shadow focus-within:shadow-xl ${inverted ? "bg-white/15 ring-1 ring-white/30 backdrop-blur" : "glass focus-within:ring-2 focus-within:ring-primary/30"} ${className ?? ""}`}>
      <label className="sr-only" htmlFor={inverted ? "verify-cta" : "verify-hero"}>{t("hero.verifyLabel")}</label>
      <div className="flex flex-1 items-center gap-2 px-2">
        <Search className={`h-4 w-4 shrink-0 ${inverted ? "text-white/80" : "text-muted-foreground"}`} />
        <input
          id={inverted ? "verify-cta" : "verify-hero"}
          value={plate}
          onChange={(e) => setPlate(e.target.value)}
          placeholder={t("hero.verifyPlaceholder")}
          autoComplete="off"
          className={`h-11 w-full bg-transparent font-mono text-base uppercase tracking-wider outline-none placeholder:font-sans placeholder:normal-case placeholder:tracking-normal ${inverted ? "text-white placeholder:text-white/60" : "placeholder:text-muted-foreground/70"}`}
        />
      </div>
      <button className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition active:scale-[0.98] ${inverted ? "bg-white text-primary hover:bg-white/90" : "bg-primary text-primary-foreground hover:opacity-90"}`}>
        {t("hero.verifyButton")} <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}

function Stat({ label, value, loading, tone }: { label: string; value: number | undefined; loading: boolean; tone: string }) {
  const shown = useCountUp(value ?? 0, 900);
  return (
    <div className="px-2 py-8 text-center">
      {loading ? (
        <div className="mx-auto h-10 w-16 animate-pulse rounded bg-muted" aria-hidden />
      ) : (
        <div className={`font-display text-4xl font-bold tabular-nums sm:text-5xl ${tone}`}>{shown.toLocaleString()}</div>
      )}
      <div className="mt-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
