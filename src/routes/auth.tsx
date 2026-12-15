import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { LanguageToggle } from "@/components/language-toggle";
import { useI18n } from "@/lib/i18n/context";
import { useAuth } from "@/hooks/useAuth";
import { useServerFn } from "@tanstack/react-start";
import { recordFailedLogin } from "@/lib/auth-audit.functions";

export const Route = createFileRoute("/auth")({ component: AuthPage });

function AuthPage() {
  const nav = useNavigate();
  const { session, loading } = useAuth();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const recordFailed = useServerFn(recordFailedLogin);

  useEffect(() => {
    if (!loading && session) nav({ to: "/admin" });
  }, [session, loading, nav]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      // Fire-and-forget: a logging failure must not block the user.
      recordFailed({ data: { email } }).catch((err) => console.error("[auth] audit failed", err));
      return;
    }
    toast.success(t("auth.signedIn"));
    nav({ to: "/admin" });
  }

  return (
    <div className="min-h-screen hero-mesh flex flex-col">
      <header className="px-6 h-16 flex items-center justify-between">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="h-4 w-4"/> {t("nav.home")}</Link>
        <div className="flex items-center gap-3">
          <div className="hidden font-mono text-xs text-muted-foreground sm:block">{t("auth.badge")}</div>
          <LanguageToggle/>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="glass animate-fade-up rounded-2xl p-8 shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <LogoMark className="h-14 w-14 drop-shadow-md"/>
              <h1 className="mt-4 text-2xl font-bold">{t("auth.title")}</h1>
              <p className="text-sm text-muted-foreground mt-1">{t("auth.subtitle")}</p>
            </div>
            <form onSubmit={onSubmit} className="mt-8 space-y-4">
              <div>
                <label htmlFor="auth-email" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("auth.email")}</label>
                <input id="auth-email" type="email" autoComplete="username" required value={email} onChange={(e)=>setEmail(e.target.value)} className="mt-1 w-full h-11 rounded-md border border-border bg-background px-3 outline-none focus:ring-2 focus:ring-primary/40"/>
              </div>
              <div>
                <label htmlFor="auth-password" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("auth.password")}</label>
                <input id="auth-password" type="password" autoComplete="current-password" required value={password} onChange={(e)=>setPassword(e.target.value)} className="mt-1 w-full h-11 rounded-md border border-border bg-background px-3 outline-none focus:ring-2 focus:ring-primary/40"/>
              </div>
              <button disabled={busy} className="w-full h-11 rounded-md bg-primary text-primary-foreground font-medium transition hover:opacity-90 active:scale-[0.98] disabled:opacity-50 inline-flex items-center justify-center gap-2">
                {busy && <Loader2 className="h-4 w-4 animate-spin"/>} {t("auth.signIn")}
              </button>
            </form>
            <p className="mt-6 text-[11px] font-mono text-center text-muted-foreground">{t("auth.monitored")}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
