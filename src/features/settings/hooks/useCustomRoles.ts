"use client";

// Custom roles ↔ backend (Settings → Custom roles, administrators)
//   GET /custom-roles · POST /custom-roles · PATCH /custom-roles/:id · DELETE /custom-roles/:id
// An agent gets a role in Settings → Agents (PATCH /agents/:id { custom_role_id }, see useAgents.ts).

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError } from "@/stores/toast-store";
import type { CustomRole } from "@/types/settings";

interface ApiRole {
  id: string;
  name: string;
  description: string | null;
  permissions: string[];
}

const NO_ROLES: CustomRole[] = [];

export function useCustomRoles() {
  const query = useQuery({
    queryKey: ["custom-roles"],
    queryFn: () => apiRequest<ApiRole[]>("/custom-roles"),
    select: (list) => list.map((r): CustomRole => ({ id: r.id, name: r.name, description: r.description ?? "", permissions: r.permissions })),
  });
  return { roles: query.data ?? NO_ROLES, isLoading: query.isLoading };
}

export function useCustomRoleActions() {
  const queryClient = useQueryClient();
  const reload = () => {
    queryClient.invalidateQueries({ queryKey: ["custom-roles"] });
    queryClient.invalidateQueries({ queryKey: ["agents"] }); // a deleted role is taken off its agents
  };

  const save = useMutation({
    mutationFn: ({ id, role }: { id?: string; role: Omit<CustomRole, "id"> }) =>
      id ? apiRequest(`/custom-roles/${id}`, { method: "PATCH", body: role }) : apiRequest("/custom-roles", { method: "POST", body: role }),
    onSuccess: reload,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/custom-roles/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return { saveRole: save.mutateAsync, isSaving: save.isPending, removeRole: remove.mutate };
}
