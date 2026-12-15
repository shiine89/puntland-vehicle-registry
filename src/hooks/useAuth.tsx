import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/hooks/auth-context";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";
import type { AppRole, AuthState } from "@/hooks/auth-context";

export type { AppRole, AuthState } from "@/hooks/auth-context";

export function useAuth(): AuthState {
  const shared = useContext(AuthContext);
  const own = useAuthState(shared === null);
  return shared ?? own;
}

function useAuthState(enabled: boolean): AuthState {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);
  // Separate from `loading`: the session resolves before the role query does,
  // and screens must not judge access until the role is known.
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    async function loadRole(uid: string) {
      setRoleLoading(true);
      const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", uid).order("role");
      if (!active) return;
      if (error) console.error("[useAuth] failed to load role", error);
      const roles = (data ?? []).map((r) => r.role as AppRole);
      if (roles.includes("admin")) setRole("admin");
      else if (roles.includes("officer")) setRole("officer");
      else if (roles.includes("viewer")) setRole("viewer");
      else setRole(null);
      setRoleLoading(false);
    }

    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        // Deferred: Supabase forbids awaiting its own calls inside this callback.
        setTimeout(() => loadRole(s.user.id), 0);
      } else {
        setRole(null);
        setRoleLoading(false);
      }
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) loadRole(data.session.user.id);
      else setRoleLoading(false);
      setLoading(false);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [enabled]);

  return {
    session, user, role, loading, roleLoading,
    isStaff: role === "admin" || role === "officer",
    isAdmin: role === "admin",
  };
}
