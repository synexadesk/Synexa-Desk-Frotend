"use client";

// Settings → Integrations ↔ backend (and the dashboard apps next to a ticket)
//   GET / POST / PATCH / DELETE /integrations/webhooks        (administrators)
//   POST /integrations/webhooks/:id/test                       → { result: "200 OK" }
//   GET / POST / PATCH / DELETE /integrations/dashboard-apps   (everyone reads, administrators change)

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError, showSuccess } from "@/stores/toast-store";
import type { DashboardApp, Webhook } from "@/types";

interface ApiWebhook {
  id: string;
  url: string;
  events: string[];
  secret: string | null;
  last_result: string | null;
  last_sent_at: string | null;
}

const toWebhook = (w: ApiWebhook): Webhook => ({ id: w.id, url: w.url, events: w.events, secret: w.secret, lastResult: w.last_result, lastSentAt: w.last_sent_at });

export function useWebhooks() {
  const query = useQuery({
    queryKey: ["webhooks"],
    queryFn: async () => (await apiRequest<ApiWebhook[]>("/integrations/webhooks")).map(toWebhook),
  });
  return { webhooks: query.data ?? [], isLoading: query.isLoading };
}

export function useDashboardApps() {
  const query = useQuery({
    queryKey: ["dashboard-apps"],
    queryFn: () => apiRequest<DashboardApp[]>("/integrations/dashboard-apps"),
  });
  return { apps: query.data ?? [], isLoading: query.isLoading };
}

export function useIntegrationActions() {
  const queryClient = useQueryClient();
  const reloadWebhooks = () => queryClient.invalidateQueries({ queryKey: ["webhooks"] });
  const reloadApps = () => queryClient.invalidateQueries({ queryKey: ["dashboard-apps"] });

  const saveWebhook = useMutation({
    mutationFn: ({ id, url, events }: { id?: string; url: string; events: string[] }) =>
      apiRequest(id ? `/integrations/webhooks/${id}` : "/integrations/webhooks", { method: id ? "PATCH" : "POST", body: { url, events } }),
    onSuccess: (_, { id }) => {
      showSuccess(id ? "Webhook updated" : "Webhook added");
      reloadWebhooks();
    },
    onError: showError,
  });

  const deleteWebhook = useMutation({
    mutationFn: (id: string) => apiRequest(`/integrations/webhooks/${id}`, { method: "DELETE" }),
    onSuccess: () => reloadWebhooks(),
    onError: showError,
  });

  // Sends a small test event now; the answer of the store's server is shown
  const testWebhook = useMutation({
    mutationFn: (id: string) => apiRequest<{ result: string }>(`/integrations/webhooks/${id}/test`, { method: "POST" }),
    onSuccess: ({ result }) => {
      if (result.startsWith("2")) showSuccess(`Your server answered: ${result}`);
      else showError(`Your server answered: ${result}`);
      reloadWebhooks();
    },
    onError: showError,
  });

  const saveApp = useMutation({
    mutationFn: ({ id, name, url }: { id?: string; name: string; url: string }) =>
      apiRequest(id ? `/integrations/dashboard-apps/${id}` : "/integrations/dashboard-apps", { method: id ? "PATCH" : "POST", body: { name, url } }),
    onSuccess: (_, { id }) => {
      showSuccess(id ? "Dashboard app updated" : "Dashboard app added");
      reloadApps();
    },
    onError: showError,
  });

  const deleteApp = useMutation({
    mutationFn: (id: string) => apiRequest(`/integrations/dashboard-apps/${id}`, { method: "DELETE" }),
    onSuccess: () => reloadApps(),
    onError: showError,
  });

  return {
    // true = saved (the dialog closes), false = refused (the reason is shown as a message)
    saveWebhook: (webhook: { id?: string; url: string; events: string[] }) => saveWebhook.mutateAsync(webhook).then(() => true, () => false),
    deleteWebhook: deleteWebhook.mutate,
    testWebhook: testWebhook.mutate,
    testingId: testWebhook.isPending ? testWebhook.variables : null,
    saveApp: (app: { id?: string; name: string; url: string }) => saveApp.mutateAsync(app).then(() => true, () => false),
    deleteApp: deleteApp.mutate,
    isSaving: saveWebhook.isPending || saveApp.isPending,
  };
}
