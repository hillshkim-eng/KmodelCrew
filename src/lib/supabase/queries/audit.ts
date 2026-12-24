import type { AuditLogRow, Json } from "../../../types/database";
import { supabaseAuth } from "../auth";

export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "upload"
  | "status_change";

export interface WriteAuditLogInput {
  adminId: string;
  action: AuditAction;
  tableName: string;
  recordId?: string | null;
  changes?: Json | null;
}

export type WriteAuditLogResult =
  | { ok: true }
  | { ok: false; error: string };

export function validateAuditInput(input: WriteAuditLogInput): string | null {
  if (!input.adminId || !input.adminId.trim()) {
    return "Admin ID is required";
  }
  if (!input.action) {
    return "Action is required";
  }
  if (!input.tableName || !input.tableName.trim()) {
    return "Table name is required";
  }
  return null;
}

export async function writeAuditLog(
  input: WriteAuditLogInput
): Promise<WriteAuditLogResult> {
  const validationError = validateAuditInput(input);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  if (!supabaseAuth) {
    return { ok: false, error: "Not connected" };
  }

  const { error } = await supabaseAuth.from("audit_logs").insert({
    admin_id: input.adminId.trim(),
    action: input.action,
    table_name: input.tableName.trim(),
    record_id: input.recordId?.trim() ?? null,
    changes: input.changes ?? null,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export async function getAuditLogs(params: {
  tableName?: string;
  adminId?: string;
  limit?: number;
} = {}): Promise<AuditLogRow[]> {
  if (!supabaseAuth) return [];

  let query = supabaseAuth
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false });

  if (params.tableName) {
    query = query.eq("table_name", params.tableName);
  }

  if (params.adminId) {
    query = query.eq("admin_id", params.adminId);
  }

  if (typeof params.limit === "number") {
    query = query.limit(params.limit);
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return data as AuditLogRow[];
}
