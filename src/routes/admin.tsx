import { createFileRoute, Outlet, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth, type AppRole } from "@/hooks/useAuth";
import { AuthContext } from "@/hooks/auth-context";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { LogoMark } from "@/components/brand/logo";
import { LanguageToggle } from "@/components/language-toggle";
import { useI18n } from "@/lib/i18n/context";
import type { MessageKey } from "@/lib/i18n/messages";
import { supabase } from "@/integrations/supabase/client";
import { LayoutDashboard, Car, Users, ArrowRightLeft, AlertTriangle, FileText, Settings, LogOut, Loader2, UserCog, ShieldCheck, Menu, Wrench } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({ component: AdminLayout });

const nav = [
  { to: "/admin", label: "admin.dashboard" as MessageKey, icon: LayoutDashboard, end: true },
  { to: "/admin/vehicles", label: "admin.vehicles" as MessageKey, icon: Car },
  { to: "/admin/owners", label: "admin.owners" as MessageKey, icon: Users },
  { to: "/admin/transfers", label: "admin.transfers" as MessageKey, icon: ArrowRightLeft },
  { to: "/admin/incidents", label: "admin.incidents" as MessageKey, icon: AlertTriangle },
  { to: "/admin/reports", label: "admin.reports" as MessageKey, icon: FileText },
  { to: "/admin/audit", label: "admin.audit" as MessageKey, icon: ShieldCheck, adminOnly: true },
  { to: "/admin/users", label: "admin.users" as MessageKey, icon: UserCog, adminOnly: true },
  { to: "/admin/data-tools", label: "admin.dataTools" as MessageKey, icon: Wrench, adminOnly: true },
  { to: "/admin/settings", label: "admin.settings" as MessageKey, icon: Settings },
];

function AdminLayout() {
  const auth = useAuth();
  const { session, loading, roleLoading, role, user, isAdmin } = auth;
  const navi = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useI18n();

  // Close the mobile drawer whenever the page changes.
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    if (!loading && !session) navi({ to: "/auth" });
  }, [session, loading, navi]);

  async function signOut() {
    await supabase.auth.signOut();
    toast.success(t("admin.signedOut"));
    navi({ to: "/auth" });
  }

  if (loading || !session || roleLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" aria-label={t("admin.loading")}/></div>;
  }

  // The database already refuses data to accounts without a role; this
  // explains why instead of showing an empty console.
  if (!role) {
    return (
      <div className="min-h-screen flex items-center justify-center hero-mesh px-4">
        <div className="glass max-w-md rounded-2xl p-10 text-center">
          <ShieldCheck className="h-10 w-10 mx-auto text-primary"/>
          <h1 className="mt-4 text-2xl font-semibold">{t("admin.noAccessTitle")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("admin.noAccessBody", { email: user?.email ?? "" })}</p>
          <button onClick={signOut} className="mt-6 inline-flex items-center gap-2 rounded-md border border-border px-5 py-2.5 text-sm hover:bg-muted">
            <LogOut className="h-4 w-4"/> {t("admin.signOut")}
          </button>
        </div>
      </div>
    );
  }

  const items = nav.filter((i) => !i.adminOnly || isAdmin);
  const current = items.find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)));

  return (
    <AuthContext.Provider value={auth}>
      <div className="min-h-screen bg-muted/30 lg:flex">
        {/* Desktop: fixed sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen bg-card border-r border-border">
          <Brand/>
          <SidebarNav items={items} pathname={pathname} email={user?.email} role={role} onSignOut={signOut}/>
        </aside>

        {/* Mobile/tablet: top bar + drawer */}
        <header className="lg:hidden sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-card/95 px-2 backdrop-blur supports-[backdrop-filter]:bg-card/80">
          <button onClick={() => setMenuOpen(true)} aria-label={t("admin.openMenu")} aria-expanded={menuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-muted active:bg-muted">
            <Menu className="h-5 w-5"/>
          </button>
          <LogoMark className="h-8 w-8 shrink-0"/>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold leading-tight">{current ? t(current.label) : "PL Registry"}</div>
            <div className="text-[10px] font-mono uppercase text-muted-foreground">{role}</div>
          </div>
          <LanguageToggle/>
        </header>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left"
            className="flex w-72 max-w-[85vw] flex-col gap-0 p-0 data-[state=open]:duration-300 data-[state=closed]:duration-200 motion-reduce:animate-none motion-reduce:transition-none">
            <SheetTitle className="sr-only">{t("admin.navigation")}</SheetTitle>
            <Brand/>
            <SidebarNav items={items} pathname={pathname} email={user?.email} role={role} onSignOut={signOut}/>
          </SheetContent>
        </Sheet>

        <main className="min-w-0 flex-1">
          <Outlet/>
        </main>
      </div>
    </AuthContext.Provider>
  );
}

function Brand() {
  const { t } = useI18n();
  return (
    <div className="h-16 flex shrink-0 items-center gap-3 px-5 border-b border-border">
      <LogoMark className="h-9 w-9 shrink-0"/>
      <div>
        <div className="text-sm font-semibold leading-tight">PL Registry</div>
        <div className="text-[10px] font-mono text-muted-foreground">{t("admin.console")}</div>
      </div>
    </div>
  );
}

function SidebarNav({
  items, pathname, email, role, onSignOut,
}: {
  items: typeof nav;
  pathname: string;
  email: string | undefined;
  role: AppRole | null;
  onSignOut: () => void;
}) {
  const { t } = useI18n();
  return (
    <>
      <nav aria-label="Admin" className="flex-1 overflow-y-auto p-3 space-y-1">
        {items.map((item) => {
          const active = item.end ? pathname === item.to : pathname.startsWith(item.to);
          return (
            <Link key={item.to} to={item.to as never} aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors duration-150 ${active ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-muted hover:text-foreground"}`}>
              <item.icon className="h-4 w-4 shrink-0"/> {t(item.label)}
            </Link>
          );
        })}
      </nav>
      <div className="shrink-0 p-3 border-t border-border">
        <div className="mb-2 flex items-center justify-between gap-2 px-3 py-2">
          <div className="min-w-0">
            <div className="text-xs font-medium truncate">{email}</div>
            <div className="text-[10px] font-mono uppercase text-muted-foreground">{role ?? "no role"}</div>
          </div>
          <LanguageToggle className="hidden lg:inline-flex"/>
        </div>
        <button onClick={onSignOut} className="w-full flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-foreground/70 transition-colors hover:bg-muted hover:text-foreground">
          <LogOut className="h-4 w-4"/> {t("admin.signOut")}
        </button>
      </div>
    </>
  );
}
