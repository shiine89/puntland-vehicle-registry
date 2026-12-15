import { createContext } from "react";
import type { Session, User } from "@supabase/supabase-js";

export type AppRole = "admin" | "officer" | "viewer";

export type AuthState = {
  session: Session | null;
  user: User | null;
  role: AppRole | null;
  loading: boolean;
  roleLoading: boolean;
  isStaff: boolean;
  isAdmin: boolean;
};

// The admin layout resolves the session and role once and shares it here, so
// pages under it don't re-query the role and briefly render as "no access".
export const AuthContext = createContext<AuthState | null>(null);
