"use client";

// Agents ↔ backend (Settings → Agents, and the "Assignee" list on tickets)
//   GET    /agents          everyone in the open store
//   POST   /agents          invite (administrators)
//   PATCH  /agents/:id      role / custom role / paused (administrators)
//   PATCH  /agents/me       my own status
//   DELETE /agents/:id      remove from the store (administrators)
//   POST   /agents/:id/resend-invite   send the invite email again (administrators)

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError, showSuccess } from "@/stores/toast-store";
import type { SettingsAgent } from "@/types/settings";

interface ApiAgent {
  id: string;
  role: "administrator" | "agent";
  availability: "online" | "busy" | "offline";
  accepts_new_tickets: boolean;
  custom_role_id: string | null;
  invitation_accepted_at: string | null;
  users: { id: string; name: string; display_name: string | null; email: string; avatar_url: string | null };
}

function toAgent(a: ApiAgent): SettingsAgent {
  return {
    id: a.id,
    name: a.users.name,
    displayName: a.users.display_name ?? undefined,
    email: a.users.email,
    role: a.role,
    availability: a.availability,
    acceptsNewConversations: a.accepts_new_tickets,
    avatarUrl: a.users.avatar_url ?? undefined,
    verified: !!a.invitation_accepted_at,
    customRoleId: a.custom_role_id ?? undefined,
  };
}

const NO_AGENTS: SettingsAgent[] = [];

/** Everyone working in the open store */
export function useAgents() {
  const query = useQuery({
    queryKey: ["agents"],
    queryFn: () => apiRequest<ApiAgent[]>("/agents"),
    select: (list) => list.map(toAgent),
  });
  return { agents: query.data ?? NO_AGENTS, isLoading: query.isLoading };
}

export function useAgentActions() {
  const queryClient = useQueryClient();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["agents"] });

  // The new agent gets an email with a link to set their password
  const invite = useMutation({
    mutationFn: (agent: { name: string; email: string; role: SettingsAgent["role"]; customRoleId?: string }) =>
      apiRequest<{ invite_email_sent: boolean }>("/agents", {
        method: "POST",
        body: { name: agent.name, email: agent.email, role: agent.role, custom_role_id: agent.customRoleId },
      }),
    onSuccess: (result, agent) => {
      if (result.invite_email_sent) showSuccess(`Invite sent to ${agent.email}`);
      else showError(`Added, but the invite email could not be sent. Try "Resend invite".`);
      reload();
    },
    onError: showError,
  });

  const resend = useMutation({
    mutationFn: (id: string) => apiRequest(`/agents/${id}/resend-invite`, { method: "POST" }),
    onSuccess: () => showSuccess("Invite sent again"),
    onError: showError,
  });

  const update = useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: Partial<SettingsAgent> }) =>
      apiRequest(`/agents/${id}`, {
        method: "PATCH",
        // When the role is changed the custom role goes with it (null = none, the plain role's rules)
        body: { role: changes.role, custom_role_id: changes.role ? (changes.customRoleId ?? null) : undefined, accepts_new_tickets: changes.acceptsNewConversations },
      }),
    onSuccess: reload,
    onError: showError,
  });

  const updateMe = useMutation({
    mutationFn: (changes: Pick<Partial<SettingsAgent>, "availability" | "acceptsNewConversations">) =>
      apiRequest("/agents/me", { method: "PATCH", body: { availability: changes.availability, accepts_new_tickets: changes.acceptsNewConversations } }),
    onSuccess: reload,
    onError: showError,
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/agents/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return {
    inviteAgent: invite.mutateAsync,
    updateAgent: (id: string, changes: Partial<SettingsAgent>) => update.mutate({ id, changes }),
    updateMyStatus: updateMe.mutate,
    removeAgent: remove.mutate,
    resendInvite: resend.mutate,
  };
}
