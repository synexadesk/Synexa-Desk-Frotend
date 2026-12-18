"use client";

// WhatsApp templates ↔ backend (Settings → Templates, and "Send template" on a WhatsApp ticket)
//   GET    /templates?inbox_id=
//   POST   /templates                    { inbox_id, name, category, language, body } → sent to Meta for review
//   POST   /templates/sync               { inbox_id } → the review status from Meta
//   DELETE /templates/:id                (also at Meta)
//   POST   /tickets/:id/messages/template { template_id, params } → send an approved one

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError, showSuccess } from "@/stores/toast-store";
import type { MessageTemplate } from "@/types/settings";

// The screens show the language name; Meta wants the code
export const TEMPLATE_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "ur", name: "Urdu" },
  { code: "ar", name: "Arabic" },
];
const languageName = (code: string) => TEMPLATE_LANGUAGES.find((l) => l.code === code)?.name ?? code;
const languageCode = (name: string) => TEMPLATE_LANGUAGES.find((l) => l.name === name)?.code ?? name;

interface ApiTemplate {
  id: string;
  inbox_id: string;
  name: string;
  category: MessageTemplate["category"];
  language: string;
  body: string;
  status: MessageTemplate["status"];
  rejection_reason: string | null;
}

export type Template = MessageTemplate & { rejectionReason?: string };
const NO_TEMPLATES: Template[] = [];

/** All templates, or one inbox's */
export function useTemplates(inboxId?: string) {
  const query = useQuery({
    queryKey: ["templates", inboxId ?? "all"],
    queryFn: () => apiRequest<ApiTemplate[]>(inboxId ? `/templates?inbox_id=${inboxId}` : "/templates"),
    select: (list) =>
      list.map(
        (t): Template => ({
          id: t.id,
          inboxId: t.inbox_id,
          name: t.name,
          category: t.category,
          language: languageName(t.language),
          body: t.body,
          status: t.status,
          rejectionReason: t.rejection_reason ?? undefined,
        }),
      ),
  });
  return { templates: query.data ?? NO_TEMPLATES, isLoading: query.isLoading };
}

export function useTemplateActions() {
  const queryClient = useQueryClient();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["templates"] });

  const create = useMutation({
    mutationFn: (t: Omit<MessageTemplate, "id" | "status">) =>
      apiRequest("/templates", { method: "POST", body: { inbox_id: t.inboxId, name: t.name, category: t.category, language: languageCode(t.language), body: t.body } }),
    onSuccess: reload,
  });
  // "Check status with Meta": every given WhatsApp inbox, one after the other
  const sync = useMutation({
    mutationFn: async (inboxIds: string[]) => {
      for (const inboxId of inboxIds) await apiRequest("/templates/sync", { method: "POST", body: { inbox_id: inboxId } });
    },
    onSuccess: () => {
      showSuccess("Status updated from Meta");
      reload();
    },
    onError: showError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/templates/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });
  const send = useMutation({
    mutationFn: ({ ticketId, templateId, params }: { ticketId: string; templateId: string; params: string[] }) =>
      apiRequest(`/tickets/${ticketId}/messages/template`, { method: "POST", body: { template_id: templateId, params } }),
    onSuccess: (_, { ticketId }) => {
      queryClient.invalidateQueries({ queryKey: ["messages", ticketId] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });

  return {
    createTemplate: create.mutateAsync,
    isCreating: create.isPending,
    syncTemplates: sync.mutate,
    isSyncing: sync.isPending,
    removeTemplate: remove.mutate,
    sendTemplate: send.mutateAsync,
    isSending: send.isPending,
  };
}
