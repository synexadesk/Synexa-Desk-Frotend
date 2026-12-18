"use client";

// Automation rules ↔ backend (Settings → Automation, administrators)
//   GET /automations · POST /automations · PATCH /automations/:id · DELETE /automations/:id
// Agents, teams, labels and SLA policies are saved as ids; the screens use names (see useRuleOptions.ts).

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError } from "@/stores/toast-store";
import type { AutomationAction, AutomationCondition, AutomationRule } from "@/types/settings";
import { useRuleOptions } from "./useRuleOptions";

interface ApiRule {
  id: string;
  name: string;
  description: string | null;
  event_name: AutomationRule["event"];
  match: AutomationRule["match"];
  conditions: AutomationCondition[];
  actions: AutomationAction[];
  enabled: boolean;
  created_at: string;
}

type RuleInput = Omit<AutomationRule, "id" | "createdAt">;
const NO_RULES: AutomationRule[] = [];

export function useAutomations() {
  const { toName } = useRuleOptions();
  const query = useQuery({ queryKey: ["automations"], queryFn: () => apiRequest<ApiRule[]>("/automations") });

  const rules = query.data?.map(
    (r): AutomationRule => ({
      id: r.id,
      name: r.name,
      description: r.description ?? "",
      event: r.event_name,
      match: r.match,
      conditions: r.conditions.map((c) => ({ ...c, value: toName(c.attribute, c.value) })),
      actions: r.actions.map((a) => ({ type: a.type, value: toName(a.type, a.value) })),
      enabled: r.enabled,
      createdAt: r.created_at,
    }),
  );
  return { rules: rules ?? NO_RULES, isLoading: query.isLoading };
}

export function useAutomationActions() {
  const queryClient = useQueryClient();
  const { toId } = useRuleOptions();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["automations"] });

  const toBody = (rule: Partial<RuleInput>) => ({
    name: rule.name,
    description: rule.description,
    event_name: rule.event,
    match: rule.match,
    enabled: rule.enabled,
    conditions: rule.conditions?.map((c) => ({ attribute: c.attribute, operator: c.operator, value: toId(c.attribute, c.value) })),
    actions: rule.actions?.map((a) => ({ type: a.type, value: toId(a.type, a.value ?? "") })),
  });

  const save = useMutation({
    mutationFn: ({ id, rule }: { id?: string; rule: RuleInput }) =>
      id ? apiRequest(`/automations/${id}`, { method: "PATCH", body: toBody(rule) }) : apiRequest("/automations", { method: "POST", body: toBody(rule) }),
    onSuccess: reload,
  });
  const setEnabled = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) => apiRequest(`/automations/${id}`, { method: "PATCH", body: { enabled } }),
    onSuccess: reload,
    onError: showError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/automations/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return {
    saveRule: save.mutateAsync, // the dialog waits, to show the backend's error inside it
    isSaving: save.isPending,
    setRuleEnabled: (id: string, enabled: boolean) => setEnabled.mutate({ id, enabled }),
    removeRule: remove.mutate,
  };
}
