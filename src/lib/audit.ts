import { supabase } from "@/integrations/supabase/client";

// Row changes (insert/update/delete) are audited by database triggers.
// This is only for events that don't change a row; the server checks the
// action against an allowlist and records the caller's identity itself.
export type AuditEvent = "certificate_issued" | "report_exported";

export async function logAudit(action: AuditEvent, table?: string, recordId?: string) {
  const { error } = await supabase.rpc("log_event", {
    p_action: action,
    p_table: table,
    p_record_id: recordId,
  });
  if (error) console.error("[audit] log_event failed", error);
}
