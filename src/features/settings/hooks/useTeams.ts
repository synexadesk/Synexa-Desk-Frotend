"use client";

// Teams ↔ backend (Settings → Teams, and the "Team" list on tickets)
//   GET /teams · POST /teams · PATCH /teams/:id · PUT /teams/:id/members · DELETE /teams/:id

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError } from "@/stores/toast-store";
import type { Team } from "@/types/settings";

interface ApiTeam {
  id: string;
  name: string;
  description: string | null;
  allow_auto_assign: boolean;
  team_members: { member_id: string }[];
}

function toTeam(t: ApiTeam): Team {
  return {
    id: t.id,
    name: t.name,
    description: t.description ?? "",
    allowAutoAssign: t.allow_auto_assign,
    agentIds: t.team_members.map((m) => m.member_id),
  };
}

const NO_TEAMS: Team[] = [];

export function useTeams() {
  const query = useQuery({
    queryKey: ["teams"],
    queryFn: () => apiRequest<ApiTeam[]>("/teams"),
    select: (list) => list.map(toTeam),
  });
  return { teams: query.data ?? NO_TEAMS, isLoading: query.isLoading };
}

export function useTeamActions() {
  const queryClient = useQueryClient();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["teams"] });
  const toBody = (t: Partial<Team>) => ({ name: t.name, description: t.description, allow_auto_assign: t.allowAutoAssign });

  const create = useMutation({
    mutationFn: async (team: Omit<Team, "id">) => {
      const saved = await apiRequest<ApiTeam>("/teams", { method: "POST", body: toBody(team) });
      if (team.agentIds.length) await apiRequest(`/teams/${saved.id}/members`, { method: "PUT", body: { member_ids: team.agentIds } });
    },
    onSuccess: reload,
    onError: showError,
  });

  const update = useMutation({
    mutationFn: async ({ id, changes }: { id: string; changes: Partial<Team> }) => {
      if (changes.name !== undefined || changes.description !== undefined || changes.allowAutoAssign !== undefined) {
        await apiRequest(`/teams/${id}`, { method: "PATCH", body: toBody(changes) });
      }
      if (changes.agentIds) await apiRequest(`/teams/${id}/members`, { method: "PUT", body: { member_ids: changes.agentIds } });
    },
    onSuccess: reload,
    onError: showError,
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/teams/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return {
    createTeam: create.mutate,
    updateTeam: (id: string, changes: Partial<Team>) => update.mutate({ id, changes }),
    removeTeam: remove.mutate,
  };
}
