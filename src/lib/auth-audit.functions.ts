import { createServerFn } from "@tanstack/react-start";

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,63}$/;

// A signed-out visitor has no permission to write audit rows, so failed
// sign-ins are recorded here with the service role. Only the attempted email
// is stored — never the password.
export const recordFailedLogin = createServerFn({ method: "POST" })
  .inputValidator((input: { email: string }) => {
    const email = String(input?.email ?? "").trim().toLowerCase();
    if (!EMAIL_RE.test(email)) throw new Error("invalid email");
    return { email };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("audit_logs").insert({
      action: "login_failed",
      table_name: "auth",
      user_email: data.email,
    });
    if (error) console.error("[recordFailedLogin] insert failed", error);
    return { ok: true };
  });
