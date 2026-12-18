"use client";

// SLA policies ↔ backend (Settings → SLA, and the "SLA policy" picker on a ticket)
//   GET /sla-policies · POST /sla-policies · PATCH /sla-policies/:id · DELETE /sla-policies/:id   (changes: administrators)
// A ticket gets a policy with PATCH /tickets/:id { sla_policy_id } (see features/tickets/hooks/useTickets.ts).

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError } from "@/stores/toast-store";
import type { SlaPolicy } from "@/types/settings";

interface ApiSlaPolicy {
  id: string;
  name: string;
  description: string | null;
  first_response_minutes: number;
  next_response_minutes: number | null;
  resolution_minutes: number;
  business_hours_only: boolean;
}

function toPolicy(p: ApiSlaPolicy): SlaPolicy {
  return {
    id: p.id,
    name: p.name,
    description: p.description ?? "",
    firstResponseMinutes: p.first_response_minutes,
    nextResponseMinutes: p.next_response_minutes ?? 0, // 0 = no next reply target
    resolutionMinutes: p.resolution_minutes,
    businessHoursOnly: p.business_hours_only,
  };
}

const toBody = (p: Omit<SlaPolicy, "id">) => ({
  name: p.name,
  description: p.description,
  first_response_minutes: p.firstResponseMinutes,
  next_response_minutes: p.nextResponseMinutes || null,
  resolution_minutes: p.resolutionMinutes,
  business_hours_only: p.businessHoursOnly,
});

const NO_POLICIES: SlaPolicy[] = [];

export function useSlaPolicies() {
  const query = useQuery({
    queryKey: ["sla-policies"],
    queryFn: () => apiRequest<ApiSlaPolicy[]>("/sla-policies"),
    select: (list) => list.map(toPolicy),
  });
  return { policies: query.data ?? NO_POLICIES, isLoading: query.isLoading };
}

export function useSlaPolicyActions() {
  const queryClient = useQueryClient();
  const reload = () => {
    queryClient.invalidateQueries({ queryKey: ["sla-policies"] });
    queryClient.invalidateQueries({ queryKey: ["tickets"] }); // deleting a policy clears its tickets' clocks
  };

  const save = useMutation({
    mutationFn: ({ id, policy }: { id?: string; policy: Omit<SlaPolicy, "id"> }) =>
      id ? apiRequest(`/sla-policies/${id}`, { method: "PATCH", body: toBody(policy) }) : apiRequest("/sla-policies", { method: "POST", body: toBody(policy) }),
    onSuccess: reload,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/sla-policies/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return {
    savePolicy: save.mutateAsync, // the dialog waits, to show the backend's error inside it
    isSaving: save.isPending,
    removePolicy: remove.mutate,
  };
}
