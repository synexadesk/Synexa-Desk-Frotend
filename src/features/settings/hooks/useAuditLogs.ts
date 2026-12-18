"use client";

// Audit logs ↔ backend (Settings → Audit logs, administrators)
//   GET /audit-logs?per_page=  — newest first. The backend writes a line for every settings change an administrator makes.

import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { AuditLog } from "@/types/settings";

interface ApiAuditLog {
  id: string;
  actor_name: string;
  action: string; // "inbox.updated", "inbox.connect"
  changes: { fields?: string[]; name?: string } | null;
  created_at: string;
}

const VERBS: Record<string, string> = { created: "Created", updated: "Updated", deleted: "Deleted" };

// "inbox.updated" + "Support" + ["greeting_message"] → 'Updated inbox "Support" (greeting message)'
function describe(log: ApiAuditLog) {
  const [entity, verb] = log.action.split(".");
  const what = entity.replace(/_/g, " ") + (log.changes?.name ? ` "${log.changes.name}"` : "");
  const text = VERBS[verb] ? `${VERBS[verb]} ${what}` : `${what}: ${verb.replace(/_/g, " ")}`;
  const fields = log.changes?.fields?.length && verb === "updated" ? ` (${log.changes.fields.map((f) => f.replace(/_/g, " ")).join(", ")})` : "";
  return text + fields;
}

const NO_LOGS: AuditLog[] = [];

/** The last 100 changes (the most the backend gives at once; the table pages through them) */
export function useAuditLogs() {
  const query = useQuery({
    queryKey: ["audit-logs"],
    queryFn: () => apiRequest<{ data: ApiAuditLog[] }>("/audit-logs?per_page=100"),
    select: (page) => page.data.map((l): AuditLog => ({ id: l.id, actor: l.actor_name, action: describe(l), createdAt: l.created_at })),
  });
  return { logs: query.data ?? NO_LOGS, isLoading: query.isLoading };
}
