import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type AppRole = "admin" | "officer" | "viewer";

export type ManagedUser = {
  id: string;
  email: string | null;
  full_name: string | null;
  roles: AppRole[];
  created_at: string | null;
  last_sign_in_at: string | null;
};

function hasServiceKey(): boolean {
  return !!process.env.SUPABASE_SERVICE_ROLE_KEY;
}

// Account create/delete/password reset need the auth admin API.
function requireServiceKey() {
  if (!hasServiceKey()) {
    throw new Error(
      "This server has no SUPABASE_SERVICE_ROLE_KEY, so accounts cannot be created, deleted or have passwords reset here. Use the Lovable-hosted app for that.",
    );
  }
}

async function assertAdmin(context: any) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || !data) throw new Error("Forbidden: admin only");
}

type AdminClient = (typeof import("@/integrations/supabase/client.server"))["supabaseAdmin"];

// Service-role writes bypass auth.uid(), so the DB triggers can't tell who
// acted. Record the acting admin explicitly.
async function writeAudit(
  admin: AdminClient,
  actorId: string,
  action: string,
  recordId: string,
  newData?: Record<string, unknown>,
) {
  const { data: actor } = await admin.auth.admin.getUserById(actorId);
  const { error } = await admin.from("audit_logs").insert({
    user_id: actorId,
    user_email: actor?.user?.email ?? null,
    action,
    table_name: "auth.users",
    record_id: recordId,
    new_data: (newData ?? null) as never,
  });
  if (error) console.error("[users-admin] audit insert failed", error);
}

async function isOnlyAdmin(admin: AdminClient, userId: string): Promise<boolean> {
  const { data, error } = await admin.from("user_roles").select("user_id").eq("role", "admin");
  if (error) throw error;
  const admins = (data ?? []).map((r) => r.user_id);
  return admins.length === 1 && admins[0] === userId;
}

// Listing and role changes go through admin-checked database functions, so
// they work even where the service-role key is not configured (e.g. Vercel).
export const listUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ManagedUser[]> => {
    const { data, error } = await context.supabase.rpc("admin_list_users");
    if (error) throw new Error(error.message);
    return (data ?? []).map((u) => ({
      id: u.id,
      email: u.email ?? null,
      full_name: u.full_name ?? null,
      roles: (u.roles ?? []) as AppRole[],
      created_at: u.created_at ?? null,
      last_sign_in_at: u.last_sign_in_at ?? null,
    }));
  });

/** Whether account create/delete/password reset is available on this server. */
export const getAccountAdminStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    return { canManageAccounts: hasServiceKey() };
  });

export const createUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { email: string; password: string; full_name?: string; role: AppRole }) => {
    const email = String(input?.email ?? "").trim().toLowerCase();
    const password = String(input?.password ?? "");
    if (!email || !password) throw new Error("email and password are required");
    if (password.length < 8) throw new Error("password must be at least 8 characters");
    const role = (input?.role ?? "viewer") as AppRole;
    if (!["admin", "officer", "viewer"].includes(role)) throw new Error("invalid role");
    return { email, password, full_name: input?.full_name?.trim() || null, role };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    requireServiceKey();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { full_name: data.full_name ?? data.email },
    });
    if (error) throw error;
    const uid = created.user!.id;

    await supabaseAdmin.from("profiles").upsert({
      id: uid,
      email: data.email,
      full_name: data.full_name ?? data.email,
    });
    const { error: roleErr } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: uid, role: data.role });
    if (roleErr) {
      // Don't leave a login with no role behind.
      await supabaseAdmin.auth.admin.deleteUser(uid);
      throw roleErr;
    }
    await writeAudit(supabaseAdmin, context.userId, "user_created", uid, {
      email: data.email,
      role: data.role,
    });
    return { ok: true, id: uid };
  });

export const deleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string }) => ({ userId: String(input?.userId ?? "") }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    requireServiceKey();
    if (data.userId === context.userId) throw new Error("You cannot delete your own account");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (await isOnlyAdmin(supabaseAdmin, data.userId)) {
      throw new Error("You cannot delete the only administrator");
    }
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (error) throw error;
    await writeAudit(supabaseAdmin, context.userId, "user_deleted", data.userId);
    return { ok: true };
  });

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string; role: AppRole }) => {
    const role = input?.role as AppRole;
    if (!["admin", "officer", "viewer"].includes(role)) throw new Error("invalid role");
    return { userId: String(input?.userId ?? ""), role };
  })
  .handler(async ({ data, context }) => {
    // The function checks admin rights, keeps at least one admin, and the
    // user_roles trigger audits the change with the caller's identity.
    const { error } = await context.supabase.rpc("admin_set_role", {
      p_user_id: data.userId,
      p_role: data.role,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const resetUserPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string; password: string }) => {
    const password = String(input?.password ?? "");
    if (password.length < 8) throw new Error("password must be at least 8 characters");
    return { userId: String(input?.userId ?? ""), password };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    requireServiceKey();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      password: data.password,
    });
    if (error) throw error;
    await writeAudit(supabaseAdmin, context.userId, "password_reset", data.userId);
    return { ok: true };
  });
