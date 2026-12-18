"use client";

// The customer's CSAT survey ↔ backend (public: no login, the signed link is the key)
//   GET  /csat/:token          what to show (+ the earlier answer)
//   POST /csat/:token          { rating: 1-5, comment? } — answering again changes it

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";

export interface Survey {
  store_name: string;
  ticket_number: number;
  display_type: "emoji" | "star";
  message: string | null;
  rating: number | null;
  comment: string | null;
}

export function useSurvey(token: string) {
  return useQuery({ queryKey: ["csat", token], queryFn: () => apiRequest<Survey>(`/csat/${token}`), retry: false });
}

export function useRateSurvey(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (answer: { rating: number; comment: string }) => apiRequest(`/csat/${token}`, { method: "POST", body: answer }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["csat", token] }),
  });
}
