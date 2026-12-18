"use client";

// Macros ↔ backend (Settings → Macros, and "Run macro" on a ticket)
//   GET /macros (public + mine) · POST /macros · PATCH /macros/:id · DELETE /macros/:id
//   POST /macros/:id/run { ticket_id, shipping_address? }  (the address only for the macro "edit last order's address")
// Personal macros: only their maker. Public macros: made and changed by administrators, run by anyone.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { showError, showSuccess } from "@/stores/toast-store";
import type { AutomationAction, Macro } from "@/types/settings";
import { useRuleOptions } from "./useRuleOptions";

interface ApiMacro {
  id: string;
  name: string;
  visibility: Macro["visibility"];
  actions: AutomationAction[];
}

const NO_MACROS: Macro[] = [];

export function useMacros() {
  const { toName } = useRuleOptions();
  const query = useQuery({ queryKey: ["macros"], queryFn: () => apiRequest<ApiMacro[]>("/macros") });
  const macros = query.data?.map((m): Macro => ({ ...m, actions: m.actions.map((a) => ({ type: a.type, value: toName(a.type, a.value) })) }));
  return { macros: macros ?? NO_MACROS, isLoading: query.isLoading };
}

export function useMacroActions() {
  const queryClient = useQueryClient();
  const { toId } = useRuleOptions();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["macros"] });
  const toBody = (macro: Omit<Macro, "id">) => ({
    name: macro.name,
    visibility: macro.visibility,
    actions: macro.actions.map((a) => ({ type: a.type, value: toId(a.type, a.value ?? "") })),
  });

  const save = useMutation({
    mutationFn: ({ id, macro }: { id?: string; macro: Omit<Macro, "id"> }) =>
      id ? apiRequest(`/macros/${id}`, { method: "PATCH", body: toBody(macro) }) : apiRequest("/macros", { method: "POST", body: toBody(macro) }),
    onSuccess: reload,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest(`/macros/${id}`, { method: "DELETE" }),
    onSuccess: reload,
    onError: showError,
  });
  const run = useMutation({
    mutationFn: ({ macro, ticketId, shippingAddress }: { macro: Macro; ticketId: string; shippingAddress?: object }) =>
      apiRequest(`/macros/${macro.id}/run`, { method: "POST", body: { ticket_id: ticketId, shipping_address: shippingAddress } }),
    onSuccess: (_, { macro, ticketId }) => {
      showSuccess(`Ran "${macro.name}"`);
      queryClient.invalidateQueries({ queryKey: ["shopify-orders"] }); // a Shopify action may have changed an order
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["messages", ticketId] });
    },
    onError: showError,
  });

  return {
    saveMacro: save.mutateAsync,
    isSaving: save.isPending,
    removeMacro: remove.mutate,
    runMacro: (macro: Macro, ticketId: string, shippingAddress?: object) => run.mutate({ macro, ticketId, shippingAddress }),
    runningMacroId: run.isPending ? run.variables?.macro.id : undefined, // a macro takes a few seconds: its button says "Running…"
  };
}
