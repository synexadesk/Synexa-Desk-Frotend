"use client";

// Labels ↔ backend (Settings → Labels, and the tags on tickets and contacts)
//   GET /labels · POST /labels · PATCH /labels/:id · DELETE /labels/:id   (changes: administrators)

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError } from "@/stores/toast-store";
import type { Label } from "@/types/settings";

export interface ApiLabel {
  id: string;
  title: string;
  description: string | null;
  color: string;
  show_in_sidebar: boolean;
}

function toLabel(l: ApiLabel): Label {
  return { id: l.id, title: l.title, description: l.description ?? "", color: l.color, showInSidebar: l.show_in_sidebar };
}

const toBody = (l: Partial<Label>) => ({ title: l.title, description: l.description, color: l.color, show_in_sidebar: l.showInSidebar });

/** Label titles are lowercase without spaces, e.g. "Late Delivery" → "late-delivery" */
export const toLabelTitle = (text: string) => text.trim().replace(/^#/, "").toLowerCase().replace(/\s+/g, "-");

const NO_LABELS: Label[] = [];

export function useLabels() {
  const query = useQuery({
    queryKey: ["labels"],
    queryFn: () => apiRequest<ApiLabel[]>("/labels"),
    select: (list) => list.map(toLabel),
  });
  return { labels: query.data ?? NO_LABELS, isLoading: query.isLoading };
}

export function useLabelActions() {
  const queryClient = useQueryClient();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["labels"] });

  const create = useMutation({
    mutationFn: (label: Omit<Label, "id">) => apiRequest<ApiLabel>("/labels", { method: "POST", body: toBody(label) }),
    onSuccess: reload,
    onError: showError,
  });
  const update = useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: Partial<Label> }) => apiRequest(`/labels/${id}`, { method: "PATCH", body: toBody(changes) }),
    onSuccess: reload,
    onError: showError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/labels/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return {
    createLabel: create.mutateAsync,
    updateLabel: (id: string, changes: Partial<Label>) => update.mutate({ id, changes }),
    removeLabel: remove.mutate,
  };
}

/**
 * Tag titles → label ids. A tag that is not a label yet is created first
 * (only administrators may create labels; for agents the backend answers 403 and the error is shown).
 */
export async function labelIdsFor(titles: string[], existing: Label[]) {
  const ids: string[] = [];
  for (const title of titles.map(toLabelTitle)) {
    const found = existing.find((l) => l.title === title);
    if (found) ids.push(found.id);
    else ids.push((await apiRequest<ApiLabel>("/labels", { method: "POST", body: { title } })).id);
  }
  return ids;
}
