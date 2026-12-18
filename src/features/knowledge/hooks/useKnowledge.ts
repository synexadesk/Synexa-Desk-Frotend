"use client";

// Knowledge Base ↔ backend (approved FAQs, documents, semantic/DB search)
//   GET /captain/faqs?status=approved
//   GET /captain/documents
//   GET /captain/knowledge/search?q=...

import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";

export interface KnowledgeItem {
  id: string;
  title: string;
  sourceType: "faq" | "url" | "pdf" | "text";
  summary: string;
  content: string;
  usedInTickets: number;
  updatedAt: string;
}

interface ApiFaqItem {
  id: string;
  question: string;
  answer: string;
  used_in_tickets: number;
  updated_at: string;
}

interface ApiDocItem {
  id: string;
  name: string;
  source_type: "url" | "pdf" | "text";
  url: string | null;
  content: string;
  used_in_tickets: number;
  updated_at: string;
}

export interface KnowledgeSearchHit {
  source_id: string;
  title: string;
  content: string;
  score: number;
}

export function useKnowledgeBase() {
  const faqs = useQuery({
    queryKey: ["knowledge", "faqs"],
    queryFn: () => apiRequest<ApiFaqItem[]>("/captain/faqs?status=approved"),
  });
  const docs = useQuery({
    queryKey: ["knowledge", "documents"],
    queryFn: () => apiRequest<ApiDocItem[]>("/captain/documents"),
  });

  const items: KnowledgeItem[] = [
    ...(faqs.data ?? []).map((f) => ({
      id: f.id,
      title: f.question,
      sourceType: "faq" as const,
      summary: f.answer.slice(0, 140),
      content: f.answer,
      usedInTickets: f.used_in_tickets ?? 0,
      updatedAt: f.updated_at,
    })),
    ...(docs.data ?? []).map((d) => ({
      id: d.id,
      title: d.name || d.url || "Document",
      sourceType: d.source_type,
      summary: (d.content || d.url || "Document").slice(0, 140),
      content: d.content || d.url || "",
      usedInTickets: d.used_in_tickets ?? 0,
      updatedAt: d.updated_at,
    })),
  ];

  const searchMutation = useMutation({
    mutationFn: (q: string) =>
      apiRequest<KnowledgeSearchHit[]>(`/captain/knowledge/search?q=${encodeURIComponent(q)}`),
  });

  return {
    items,
    isLoading: faqs.isLoading || docs.isLoading,
    error: faqs.error ?? docs.error,
    searchKnowledge: searchMutation.mutateAsync,
    isSearching: searchMutation.isPending,
  };
}
