import { createFileRoute, Outlet, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth, type AppRole } from "@/hooks/useAuth";
import { AuthContext } from "@/hooks/auth-context";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { LayoutDashboard, Car, Users, ArrowRightLeft, AlertTriangle, FileText, Settings, LogOut, Loader2, UserCog, ShieldCheck, Menu } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({ component: AdminLayout });

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/vehicles", label: "Vehicles", icon: Car },
  { to: "/admin/owners", label: "Owners", icon: Users },
  { to: "/admin/transfers", label: "Transfers", icon: ArrowRightLeft },
  { to: "/admin/incidents", label: "Incidents", icon: AlertTriangle },
  { to: "/admin/reports", label: "Reports", icon: FileText },
  { to: "/admin/audit", label: "Audit Log", icon: ShieldCheck, adminOnly: true },
  { to: "/admin/users", label: "Users", icon: UserCog, adminOnly: true },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

function AdminLayout() {
  const auth = useAuth();
  const { session, loading, roleLoading, role, user, isAdmin } = auth;
  const navi = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile drawer whenever the page changes.
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    if (!loading && !session) navi({ to: "/auth" });
  }, [session, loading, navi]);

  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navi({ to: "/auth" });
  }

  if (loading || !session || roleLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading"/></div>;
  }

  // The database already refuses data to accounts without a role; this
  // explains why instead of showing an empty console.
  if (!role) {
    return (
      <div className="min-h-screen flex items-center justify-center hero-mesh px-4">
        <div className="glass max-w-md rounded-2xl p-10 text-center">
          <ShieldCheck className="h-10 w-10 mx-auto text-primary"/>
          <h1 className="mt-4 text-2xl font-semibold">No access yet</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account <span className="font-mono">{user?.email}</span> has no role assigned.
            Ask an administrator to give you access.
          </p>
          <button onClick={signOut} className="mt-6 inline-flex items-center gap-2 rounded-md border border-border px-5 py-2.5 text-sm hover:bg-muted">
            <LogOut className="h-4 w-4"/> Sign out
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
          <button onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-muted active:bg-muted">
            <Menu className="h-5 w-5"/>
          </button>
          <div className="h-8 w-8 shrink-0 rounded-md gov-gradient flex items-center justify-center text-white text-sm font-bold" aria-hidden>P</div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold leading-tight">{current?.label ?? "PL Registry"}</div>
            <div className="text-[10px] font-mono uppercase text-muted-foreground">{role}</div>
          </div>
        </header>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left"
            className="flex w-72 max-w-[85vw] flex-col gap-0 p-0 data-[state=open]:duration-300 data-[state=closed]:duration-200 motion-reduce:animate-none motion-reduce:transition-none">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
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
  return (
    <div className="h-16 flex shrink-0 items-center gap-3 px-5 border-b border-border">
      <div className="h-9 w-9 rounded-md gov-gradient flex items-center justify-center text-white font-bold" aria-hidden>P</div>
      <div>
        <div className="text-sm font-semibold leading-tight">PL Registry</div>
        <div className="text-[10px] font-mono text-muted-foreground">ADMIN CONSOLE</div>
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
  return (
    <>
      <nav aria-label="Admin" className="flex-1 overflow-y-auto p-3 space-y-1">
        {items.map((item) => {
          const active = item.end ? pathname === item.to : pathname.startsWith(item.to);
          return (
            <Link key={item.to} to={item.to as never} aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors duration-150 ${active ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-muted hover:text-foreground"}`}>
              <item.icon className="h-4 w-4"/> {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="shrink-0 p-3 border-t border-border">
        <div className="px-3 py-2 mb-2">
          <div className="text-xs font-medium truncate">{email}</div>
          <div className="text-[10px] font-mono uppercase text-muted-foreground">{role ?? "no role"}</div>
        </div>
        <button onClick={onSignOut} className="w-full flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-foreground/70 transition-colors hover:bg-muted hover:text-foreground">
          <LogOut className="h-4 w-4"/> Sign out
        </button>
      </div>
    </>
  );
}
