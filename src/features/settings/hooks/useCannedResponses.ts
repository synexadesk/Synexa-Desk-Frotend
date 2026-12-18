"use client";

// Saved replies ↔ backend (Settings → Canned responses, and the "/" menu in the reply box)
//   GET /canned-responses · POST · PATCH /:id · DELETE /:id   (changes: administrators)

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError } from "@/stores/toast-store";
import type { CannedResponse } from "@/types/settings";

interface ApiCannedResponse {
  id: string;
  short_code: string;
  content: string;
}

const toCannedResponse = (c: ApiCannedResponse): CannedResponse => ({ id: c.id, shortCode: c.short_code, content: c.content });
const toBody = (c: Partial<CannedResponse>) => ({ short_code: c.shortCode, content: c.content });

const NONE: CannedResponse[] = [];

export function useCannedResponses() {
  const query = useQuery({
    queryKey: ["canned-responses"],
    queryFn: () => apiRequest<ApiCannedResponse[]>("/canned-responses"),
    select: (list) => list.map(toCannedResponse),
  });
  return { cannedResponses: query.data ?? NONE, isLoading: query.isLoading };
}

export function useCannedResponseActions() {
  const queryClient = useQueryClient();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["canned-responses"] });

  const save = useMutation({
    mutationFn: ({ id, ...response }: Partial<CannedResponse>) =>
      id
        ? apiRequest(`/canned-responses/${id}`, { method: "PATCH", body: toBody(response) })
        : apiRequest("/canned-responses", { method: "POST", body: toBody(response) }),
    onSuccess: reload,
    onError: showError,
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/canned-responses/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });

  return { saveCannedResponse: save.mutate, removeCannedResponse: remove.mutate };
}
