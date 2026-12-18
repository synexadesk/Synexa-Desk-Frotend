"use client";

// Custom attributes ↔ backend (Settings → Custom attributes, and the extra fields on contacts / tickets)
//   GET /custom-attributes · POST /custom-attributes · PATCH /custom-attributes/:id · DELETE /custom-attributes/:id   (changes: administrators)
// The screens call ticket attributes "conversation" attributes; the backend says "ticket".

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError } from "@/stores/toast-store";
import type { CustomAttribute } from "@/types/settings";

interface ApiAttribute {
  id: string;
  applies_to: "contact" | "ticket";
  display_name: string;
  key: string;
  value_type: CustomAttribute["type"];
  list_values: string[];
  description: string | null;
  required_before_solve: boolean;
}

function toAttribute(a: ApiAttribute): CustomAttribute {
  return {
    id: a.id,
    model: a.applies_to === "ticket" ? "conversation" : "contact",
    displayName: a.display_name,
    key: a.key,
    type: a.value_type,
    values: a.list_values,
    description: a.description ?? "",
    requiredBeforeSolve: a.required_before_solve,
  };
}

const NO_ATTRIBUTES: CustomAttribute[] = [];

/** All custom attributes (contact and conversation) */
export function useCustomAttributes() {
  const query = useQuery({
    queryKey: ["custom-attributes"],
    queryFn: () => apiRequest<ApiAttribute[]>("/custom-attributes"),
    select: (list) => list.map(toAttribute),
  });
  return { attributes: query.data ?? NO_ATTRIBUTES, isLoading: query.isLoading };
}

export function useCustomAttributeActions() {
  const queryClient = useQueryClient();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["custom-attributes"] });

  // New: everything. Edit: only name, choices, description and "required" (the key and type can't change).
  const save = useMutation({
    mutationFn: ({ id, attribute }: { id?: string; attribute: Omit<CustomAttribute, "id"> }) => {
      const changes = {
        display_name: attribute.displayName,
        list_values: attribute.type === "list" ? attribute.values : undefined,
        description: attribute.description,
        required_before_solve: attribute.model === "conversation" ? !!attribute.requiredBeforeSolve : undefined,
      };
      if (id) return apiRequest(`/custom-attributes/${id}`, { method: "PATCH", body: changes });
      return apiRequest("/custom-attributes", {
        method: "POST",
        body: { ...changes, applies_to: attribute.model === "conversation" ? "ticket" : "contact", key: attribute.key, value_type: attribute.type },
      });
    },
    onSuccess: reload,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/custom-attributes/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return { saveAttribute: save.mutateAsync, isSaving: save.isPending, removeAttribute: remove.mutate };
}
