"use client";

// Assignment policies ↔ backend (Settings → Agent assignment, administrators)
//   GET /assignment-policies · POST · PATCH /:id · DELETE /:id
// Auto-assign uses them for new tickets in their inboxes (take turns / least busy, max open tickets per agent).

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError } from "@/stores/toast-store";
import type { AssignmentPolicy } from "@/types/settings";

interface ApiPolicy {
  id: string;
  name: string;
  method: AssignmentPolicy["method"];
  agent_capacity: number;
  enabled: boolean;
  assignment_policy_inboxes: { inbox_id: string }[];
}

const NO_POLICIES: AssignmentPolicy[] = [];

export function useAssignmentPolicies() {
  const query = useQuery({
    queryKey: ["assignment-policies"],
    queryFn: () => apiRequest<ApiPolicy[]>("/assignment-policies"),
    select: (list) =>
      list.map(
        (p): AssignmentPolicy => ({
          id: p.id,
          name: p.name,
          method: p.method,
          agentCapacity: p.agent_capacity,
          enabled: p.enabled,
          inboxIds: p.assignment_policy_inboxes.map((i) => i.inbox_id),
        }),
      ),
  });
  return { policies: query.data ?? NO_POLICIES, isLoading: query.isLoading };
}

export function useAssignmentPolicyActions() {
  const queryClient = useQueryClient();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["assignment-policies"] });
  const toBody = (p: Partial<AssignmentPolicy>) => ({ name: p.name, method: p.method, agent_capacity: p.agentCapacity, enabled: p.enabled, inbox_ids: p.inboxIds });

  const save = useMutation({
    mutationFn: ({ id, policy }: { id?: string; policy: Partial<AssignmentPolicy> }) =>
      id ? apiRequest(`/assignment-policies/${id}`, { method: "PATCH", body: toBody(policy) }) : apiRequest("/assignment-policies", { method: "POST", body: toBody(policy) }),
    onSuccess: reload,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/assignment-policies/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return {
    savePolicy: save.mutateAsync,
    isSaving: save.isPending,
    setPolicyEnabled: (id: string, enabled: boolean) => save.mutateAsync({ id, policy: { enabled } }).catch(showError),
    removePolicy: remove.mutate,
  };
}
