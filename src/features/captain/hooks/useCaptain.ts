"use client";

// Captain ↔ backend (assistants, rules, scenarios, tools, FAQs, documents, summary)
//   GET/POST/PATCH/DELETE /captain/assistants
//   POST/DELETE           /captain/assistants/:id/inboxes
//   GET/POST/PATCH/DELETE /captain/assistants/:id/rules
//   GET/POST/PATCH/DELETE /captain/assistants/:id/scenarios
//   GET/POST/PATCH/DELETE /captain/tools  · POST /captain/tools/:id/test
//   GET/POST/PATCH/DELETE /captain/faqs   · POST /captain/faqs/:id/approve|reject
//   GET/POST/DELETE       /captain/documents · POST /captain/documents/upload · POST /:id/refresh
//   POST                  /captain/knowledge/resync
//   GET                   /captain/summary
//   POST                  /captain/playground  (the real AI, as a test: nothing real changes)

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { create } from "zustand";
import { apiRequest } from "@/lib/api-client";
import { showError, showSuccess } from "@/stores/toast-store";
import type { RunDetails } from "../lib/playground";
import type {
  Assistant,
  AudienceCondition,
  CaptainDocument,
  CaptainRule,
  CustomTool,
  DocumentStatus,
  Faq,
  FaqSuggestion,
  Scenario,
  ToolParameter,
} from "@/types";

// ---------- UI-only state (selected assistant & overview range) ----------

interface CaptainUiState {
  selectedAssistantId: string;
  overviewRange: string;
  setSelectedAssistantId: (id: string) => void;
  setOverviewRange: (range: string) => void;
}

// The assistant picked last time is kept in this browser, so a reload or a link opens the same assistant
// (not silently the first one). An id that is not in the open store's list falls back to its first assistant.
const SAVED_ASSISTANT_KEY = "omnidesk.captain.assistant";
function savedAssistantId() {
  try {
    return typeof window === "undefined" ? "" : (localStorage.getItem(SAVED_ASSISTANT_KEY) ?? "");
  } catch {
    return ""; // storage blocked (private window): start with the first assistant
  }
}

export const useCaptainUiStore = create<CaptainUiState>((set) => ({
  selectedAssistantId: savedAssistantId(),
  overviewRange: "last_7_days",
  setSelectedAssistantId: (selectedAssistantId) => {
    try {
      localStorage.setItem(SAVED_ASSISTANT_KEY, selectedAssistantId);
    } catch {
      // storage blocked: remembered only until the page reloads
    }
    set({ selectedAssistantId });
  },
  setOverviewRange: (overviewRange) => set({ overviewRange }),
}));

// ---------- Backend response types ----------

interface ApiRule {
  id: string;
  kind: "guardrail" | "guideline";
  content: string;
  position: number;
}

interface ApiAssistant {
  id: string;
  name: string;
  description: string;
  product_name: string;
  avatar_url: string | null;
  instructions: string;
  handoff_message: string;
  resolution_message: string;
  feature_conversation_faqs: boolean;
  feature_memories: boolean;
  feature_citations: boolean;
  feature_contact_attributes: boolean;
  inactivity_mode: "disabled" | "always" | "review";
  inactivity_minutes: number;
  send_resolution_message: boolean;
  audience_mode: "everyone" | "specific";
  audience_match: "all" | "any";
  audience_conditions: AudienceCondition[];
  schedule: "always" | "business_hours" | "outside_business_hours";
  review_enabled: boolean;
  reviewer_member_id: string | null;
  review_by_anyone: boolean;
  email_signature_html: string;
  captain_rules?: ApiRule[];
}

interface ApiScenario {
  id: string;
  assistant_id: string;
  title: string;
  description: string;
  instruction: string;
  enabled: boolean;
}

interface ApiTool {
  id: string;
  assistant_id: string;
  name: string;
  description: string;
  method: "GET" | "POST";
  endpoint_url: string;
  auth_type: "none" | "bearer" | "basic" | "api_key";
  has_key: boolean;
  auth_meta?: { username?: string; headerName?: string };
  require_email_verification: boolean;
  headers: { name: string; value: string }[];
  parameters: ToolParameter[];
  request_template: string | null;
  response_template: string | null;
  enabled: boolean;
}

interface ApiFaq {
  id: string;
  assistant_id: string;
  question: string;
  answer: string;
  status: "approved" | "pending";
  source_type: "manual" | "document" | "conversation";
  document_id: string | null;
  created_by_name?: string | null;
  ticket_numbers?: number[];
  language: string;
  used_in_tickets: number;
  created_at: string;
  updated_at: string;
}

interface ApiDocument {
  id: string;
  assistant_id: string;
  name: string;
  source_type: "url" | "pdf" | "text";
  url: string | null;
  file_size_bytes: string | null;
  sync_status: DocumentStatus | null;
  fail_reason: string | null;
  content: string;
  used_in_tickets: number;
  created_at: string;
  updated_at: string;
}

export interface ApiCaptainSummary {
  range: string;
  runs: number;
  handled: number;
  resolved_by_captain: number;
  handed_off: number;
  closed_with_team: number;
  outcomes: Record<"replied" | "drafted" | "handed_off" | "resolved" | "error", number>;
  tokens: {
    range_input: number;
    range_output: number;
    range_total: number;
    month_input: number;
    month_output: number;
    month_total: number;
    budget: number;
    remaining: number | null;
  };
  knowledge: { approved_faqs: number; pending_faqs: number; documents: number };
  trend: { label: string; handled: number; resolved: number }[];
}

// ---------- Mappers ----------

function toRule(r: ApiRule): CaptainRule {
  return { id: r.id, content: r.content };
}

function toAssistant(a: ApiAssistant): Assistant {
  const rules = a.captain_rules ?? [];
  return {
    id: a.id,
    name: a.name,
    description: a.description ?? "",
    productName: a.product_name ?? "",
    avatarUrl: a.avatar_url ?? undefined,
    instructions: a.instructions ?? "",
    handoffMessage: a.handoff_message ?? "",
    resolutionMessage: a.resolution_message ?? "",
    features: {
      conversationFaqs: a.feature_conversation_faqs,
      memories: a.feature_memories,
      citations: a.feature_citations,
      contactAttributes: a.feature_contact_attributes,
    },
    inactivity: {
      mode: a.inactivity_mode,
      minutes: a.inactivity_minutes,
      sendResolutionMessage: a.send_resolution_message,
    },
    audience: {
      mode: a.audience_mode,
      match: a.audience_match,
      conditions: Array.isArray(a.audience_conditions) ? a.audience_conditions : [],
    },
    schedule: a.schedule,
    review: {
      enabled: a.review_enabled,
      reviewerId: a.review_by_anyone ? "anyone" : (a.reviewer_member_id ?? "anyone"),
    },
    emailSignature: a.email_signature_html ?? "",
    guardrails: rules.filter((r) => r.kind === "guardrail").map(toRule),
    guidelines: rules.filter((r) => r.kind === "guideline").map(toRule),
  };
}

function toScenario(s: ApiScenario): Scenario {
  return {
    id: s.id,
    assistantId: s.assistant_id,
    title: s.title,
    description: s.description,
    instruction: s.instruction,
    enabled: s.enabled,
  };
}

function toTool(t: ApiTool): CustomTool {
  return {
    id: t.id,
    assistantId: t.assistant_id,
    title: t.name,
    description: t.description ?? "",
    method: t.method,
    endpointUrl: t.endpoint_url,
    authType: t.auth_type,
    authConfig: {
      username: t.auth_meta?.username,
      headerName: t.auth_meta?.headerName,
    },
    requireEmailVerification: t.require_email_verification,
    headers: Array.isArray(t.headers) ? t.headers : [],
    parameters: Array.isArray(t.parameters) ? t.parameters : [],
    requestTemplate: t.request_template ?? "",
    responseTemplate: t.response_template ?? "",
    enabled: t.enabled,
    hasKey: t.has_key,
    authMeta: t.auth_meta,
  };
}

function toFaq(f: ApiFaq): Faq {
  const source: Faq["source"] =
    f.source_type === "document" && f.document_id
      ? { type: "document", documentId: f.document_id }
      : f.source_type === "conversation"
        ? { type: "conversation", ticketNumber: f.ticket_numbers?.[0] ?? 0 }
        : { type: "manual", userName: f.created_by_name ?? "Team member" };

  return {
    id: f.id,
    assistantId: f.assistant_id,
    question: f.question,
    answer: f.answer,
    source,
    usedInConversations: f.used_in_tickets ?? 0,
    updatedAt: f.updated_at,
  };
}

function toSuggestion(f: ApiFaq): FaqSuggestion {
  return {
    id: f.id,
    assistantId: f.assistant_id,
    question: f.question,
    answer: f.answer,
    language: (f.language || "en").toUpperCase(),
    ticketNumbers: f.ticket_numbers ?? [],
    createdAt: f.created_at,
  };
}

function toDocument(d: ApiDocument): CaptainDocument {
  const bytes = d.file_size_bytes ? Number(d.file_size_bytes) : undefined;
  return {
    id: d.id,
    assistantId: d.assistant_id,
    name: d.name,
    sourceType: d.source_type,
    url: d.url ?? "",
    fileSizeMb: bytes !== undefined && !Number.isNaN(bytes) ? Math.round((bytes / 1024 / 1024) * 10) / 10 : undefined,
    status: d.sync_status,
    failReason: d.fail_reason ?? undefined,
    content: d.content ?? "",
    usedInConversations: d.used_in_tickets ?? 0,
    createdAt: d.created_at,
    updatedAt: d.updated_at,
  };
}

const NO_ASSISTANTS: Assistant[] = [];
const NO_SCENARIOS: Scenario[] = [];
const NO_TOOLS: CustomTool[] = [];
const NO_FAQS: Faq[] = [];
const NO_SUGGESTIONS: FaqSuggestion[] = [];
const NO_DOCS: CaptainDocument[] = [];

// ---------- Queries ----------

export function useCaptainAssistants() {
  const { selectedAssistantId, setSelectedAssistantId } = useCaptainUiStore();
  const query = useQuery({
    queryKey: ["captain", "assistants"],
    queryFn: async () => (await apiRequest<ApiAssistant[]>("/captain/assistants")).map(toAssistant),
  });
  const assistants = query.data ?? NO_ASSISTANTS;
  const currentAssistant = assistants.find((a) => a.id === selectedAssistantId) ?? assistants[0];
  return {
    assistants,
    currentAssistant,
    currentAssistantId: currentAssistant?.id ?? "",
    selectAssistant: setSelectedAssistantId,
    isLoading: query.isLoading,
    error: query.error,
  };
}

export function useCaptainScenarios(assistantId?: string) {
  const query = useQuery({
    queryKey: ["captain", "scenarios", assistantId ?? ""],
    enabled: !!assistantId,
    queryFn: async () =>
      (await apiRequest<ApiScenario[]>(`/captain/assistants/${assistantId}/scenarios`)).map(toScenario),
  });
  return { scenarios: query.data ?? NO_SCENARIOS, isLoading: query.isLoading, error: query.error };
}

export function useCaptainTools(assistantId?: string) {
  const query = useQuery({
    queryKey: ["captain", "tools", assistantId ?? ""],
    enabled: !!assistantId,
    queryFn: async () =>
      (await apiRequest<ApiTool[]>(`/captain/tools?assistant_id=${encodeURIComponent(assistantId!)}`)).map(toTool),
  });
  return { tools: query.data ?? NO_TOOLS, isLoading: query.isLoading, error: query.error };
}

export function useCaptainKnowledge(assistantId?: string) {
  const faqsQuery = useQuery({
    queryKey: ["captain", "faqs", assistantId ?? ""],
    enabled: !!assistantId,
    queryFn: () =>
      apiRequest<ApiFaq[]>(`/captain/faqs?assistant_id=${encodeURIComponent(assistantId!)}`),
  });

  const docsQuery = useQuery({
    queryKey: ["captain", "documents", assistantId ?? ""],
    enabled: !!assistantId,
    queryFn: async () =>
      (
        await apiRequest<ApiDocument[]>(
          `/captain/documents?assistant_id=${encodeURIComponent(assistantId!)}`,
        )
      ).map(toDocument),
  });

  const allFaqs = faqsQuery.data ?? [];
  const faqs = allFaqs.length ? allFaqs.filter((f) => f.status === "approved").map(toFaq) : NO_FAQS;
  const suggestions = allFaqs.length
    ? allFaqs.filter((f) => f.status === "pending").map(toSuggestion)
    : NO_SUGGESTIONS;

  return {
    faqs,
    suggestions,
    documents: docsQuery.data ?? NO_DOCS,
    isLoading: faqsQuery.isLoading || docsQuery.isLoading,
    error: faqsQuery.error ?? docsQuery.error,
  };
}

export function useCaptainSummary(assistantId?: string, range = "last_7_days") {
  return useQuery({
    queryKey: ["captain", "summary", assistantId ?? "", range],
    enabled: !!assistantId,
    queryFn: () =>
      apiRequest<ApiCaptainSummary>(
        `/captain/summary?assistant_id=${encodeURIComponent(assistantId!)}&range=${encodeURIComponent(range)}`,
      ),
  });
}

// ---------- Mutations ----------

function toAssistantPatch(c: Partial<Assistant>) {
  return {
    name: c.name,
    description: c.description,
    product_name: c.productName,
    avatar_url: c.avatarUrl,
    instructions: c.instructions,
    handoff_message: c.handoffMessage,
    resolution_message: c.resolutionMessage,
    feature_conversation_faqs: c.features?.conversationFaqs,
    feature_memories: c.features?.memories,
    feature_citations: c.features?.citations,
    feature_contact_attributes: c.features?.contactAttributes,
    inactivity_mode: c.inactivity?.mode,
    inactivity_minutes: c.inactivity?.minutes,
    send_resolution_message: c.inactivity?.sendResolutionMessage,
    audience_mode: c.audience?.mode,
    audience_match: c.audience?.match,
    audience_conditions: c.audience?.conditions,
    schedule: c.schedule,
    review_enabled: c.review?.enabled,
    review_by_anyone: c.review ? c.review.reviewerId === "anyone" : undefined,
    reviewer_member_id:
      c.review && c.review.reviewerId !== "anyone" ? c.review.reviewerId : undefined,
    email_signature_html: c.emailSignature,
  };
}

// ---------- Playground ----------

interface ApiPlaygroundReply {
  outcome: "replied" | "drafted" | "handed_off" | "resolved" | "error";
  text: string;
  intent: string;
  confidence: number;
  sources: { id: string; title?: string | null }[];
  tools_used: { name: string; ok: boolean }[];
  usage: { model: string; input_tokens: number; output_tokens: number; latency_ms: number };
  skipped_tools: string[];
  error?: string | null;
}

export interface PlaygroundRequest {
  assistantId: string;
  message: string;
  history: { from: "customer" | "assistant"; text: string }[];
  ticketId?: string; // test as the customer of this real ticket (orders are only read)
  guidelines: string[];
  guardrails: string[];
  scenarios: { title: string; description: string; instruction: string }[];
  knowledge: string;
}

const OUTCOME_TEXT = { replied: "Replied", drafted: "Drafted a reply", handed_off: "Handed to a person", resolved: "Replied and solved", error: "Error" };

// The AI's answer → the text and the "Run details" the screen shows
function toPlaygroundReply(r: ApiPlaygroundReply, request: PlaygroundRequest): { text: string; run: RunDetails } {
  const events = [
    ...(r.intent ? [`Intent: ${r.intent} (${Math.round(r.confidence * 100)}% sure)`] : []),
    ...r.tools_used.map((t) => `Tool call: ${t.name}${t.ok ? "" : " (failed)"}`),
    ...r.sources.map((s) => `Source: ${s.title || s.id}`),
    ...(r.outcome === "handed_off" ? ["The chat would be handed to a person"] : []),
    ...(r.skipped_tools.length ? [`Not available in tests (can change data): ${r.skipped_tools.join(", ")}`] : []),
    ...(r.error ? [`Error: ${r.error}`] : []),
    `${r.usage.model || "AI"} · ${r.usage.input_tokens + r.usage.output_tokens} tokens`,
  ];
  return {
    text: r.text || `(${OUTCOME_TEXT[r.outcome]}: no message was written)`,
    run: {
      durationMs: r.usage.latency_ms,
      handledBy: OUTCOME_TEXT[r.outcome],
      scenarios: request.scenarios.length,
      rules: request.guidelines.length + request.guardrails.length,
      knowledgeAttached: !!request.knowledge.trim(),
      events,
    },
  };
}

// Sends a test message to the real AI. No customer is contacted and nothing is saved.
export function usePlaygroundAsk() {
  const mutation = useMutation({
    mutationFn: async (request: PlaygroundRequest) => {
      const reply = await apiRequest<ApiPlaygroundReply>("/captain/playground", {
        method: "POST",
        body: {
          assistant_id: request.assistantId,
          message: request.message,
          history: request.history,
          ticket_id: request.ticketId || undefined,
          guidelines: request.guidelines,
          guardrails: request.guardrails,
          scenarios: request.scenarios,
          knowledge: request.knowledge.trim() || undefined,
        },
      });
      return toPlaygroundReply(reply, request);
    },
    onError: showError,
  });
  return { ask: mutation.mutateAsync, isAsking: mutation.isPending };
}

export function useCaptainActions() {
  const qc = useQueryClient();
  const { setSelectedAssistantId } = useCaptainUiStore();

  const reload = (...sections: string[]) => {
    for (const s of sections) qc.invalidateQueries({ queryKey: ["captain", s] });
  };

  // --- Assistants ---
  const createAssistant = useMutation({
    mutationFn: (data: { name: string; description: string; productName: string }) =>
      apiRequest<ApiAssistant>("/captain/assistants", {
        method: "POST",
        body: { name: data.name, description: data.description, product_name: data.productName },
      }),
    onSuccess: (created) => {
      setSelectedAssistantId(created.id);
      showSuccess("Assistant created");
      reload("assistants");
    },
    onError: showError,
  });

  const updateAssistant = useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: Partial<Assistant> }) =>
      apiRequest<ApiAssistant>(`/captain/assistants/${id}`, {
        method: "PATCH",
        body: toAssistantPatch(changes),
      }),
    onSuccess: () => {
      showSuccess("Settings saved");
      reload("assistants");
    },
    onError: showError,
  });

  const deleteAssistant = useMutation({
    mutationFn: (id: string) => apiRequest(`/captain/assistants/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setSelectedAssistantId("");
      showSuccess("Assistant deleted");
      reload("assistants");
      qc.invalidateQueries({ queryKey: ["inboxes"] });
    },
    onError: showError,
  });

  // --- Inbox links ---
  const attachInbox = useMutation({
    mutationFn: ({ assistantId, inboxId }: { assistantId: string; inboxId: string }) =>
      apiRequest(`/captain/assistants/${assistantId}/inboxes`, {
        method: "POST",
        body: { inbox_id: inboxId },
      }),
    onSuccess: () => {
      showSuccess("Inbox connected");
      qc.invalidateQueries({ queryKey: ["inboxes"] });
      reload("assistants");
    },
    onError: showError,
  });

  const detachInbox = useMutation({
    mutationFn: ({ assistantId, inboxId }: { assistantId: string; inboxId: string }) =>
      apiRequest(`/captain/assistants/${assistantId}/inboxes/${inboxId}`, { method: "DELETE" }),
    onSuccess: () => {
      showSuccess("Inbox disconnected");
      qc.invalidateQueries({ queryKey: ["inboxes"] });
      reload("assistants");
    },
    onError: showError,
  });

  // --- Rules ---
  const addRules = useMutation({
    mutationFn: ({
      assistantId,
      kind,
      contents,
    }: {
      assistantId: string;
      kind: "guardrail" | "guideline";
      contents: string[];
    }) =>
      apiRequest(`/captain/assistants/${assistantId}/rules`, {
        method: "POST",
        body: { kind, contents },
      }),
    onSuccess: () => {
      showSuccess("Rule added");
      reload("assistants");
    },
    onError: showError,
  });

  const updateRule = useMutation({
    mutationFn: ({ assistantId, id, content }: { assistantId: string; id: string; content: string }) =>
      apiRequest(`/captain/assistants/${assistantId}/rules/${id}`, {
        method: "PATCH",
        body: { content },
      }),
    onSuccess: () => reload("assistants"),
    onError: showError,
  });

  const deleteRules = useMutation({
    mutationFn: async ({ assistantId, ids }: { assistantId: string; ids: string[] }) => {
      await Promise.all(
        ids.map((id) =>
          apiRequest(`/captain/assistants/${assistantId}/rules/${id}`, { method: "DELETE" }),
        ),
      );
    },
    onSuccess: () => {
      showSuccess("Rule deleted");
      reload("assistants");
    },
    onError: showError,
  });

  // --- Scenarios ---
  const saveScenario = useMutation({
    mutationFn: ({
      assistantId,
      id,
      title,
      description,
      instruction,
    }: {
      assistantId: string;
      id?: string;
      title: string;
      description: string;
      instruction: string;
    }) =>
      apiRequest(
        id ? `/captain/assistants/${assistantId}/scenarios/${id}` : `/captain/assistants/${assistantId}/scenarios`,
        { method: id ? "PATCH" : "POST", body: { title, description, instruction } },
      ),
    onSuccess: (_, { id }) => {
      showSuccess(id ? "Scenario updated" : "Scenario created");
      reload("scenarios");
    },
    onError: showError,
  });

  const toggleScenario = useMutation({
    mutationFn: ({ assistantId, id, enabled }: { assistantId: string; id: string; enabled: boolean }) =>
      apiRequest(`/captain/assistants/${assistantId}/scenarios/${id}`, {
        method: "PATCH",
        body: { enabled },
      }),
    onSuccess: () => reload("scenarios"),
    onError: showError,
  });

  const deleteScenarios = useMutation({
    mutationFn: async ({ assistantId, ids }: { assistantId: string; ids: string[] }) => {
      await Promise.all(
        ids.map((id) =>
          apiRequest(`/captain/assistants/${assistantId}/scenarios/${id}`, { method: "DELETE" }),
        ),
      );
    },
    onSuccess: () => {
      showSuccess("Scenario deleted");
      reload("scenarios");
    },
    onError: showError,
  });

  // --- Tools ---
  const saveTool = useMutation({
    mutationFn: (tool: Omit<CustomTool, "id" | "enabled"> & { id?: string }) => {
      const hasSecretInput = Object.values(tool.authConfig ?? {}).some(
        (v) => typeof v === "string" && v.trim().length > 0,
      );
      const body = {
        ...(tool.id ? {} : { assistant_id: tool.assistantId }),
        name: tool.title,
        description: tool.description,
        method: tool.method,
        endpoint_url: tool.endpointUrl,
        auth_type: tool.authType,
        ...(tool.authType !== "none" && hasSecretInput ? { auth_config: tool.authConfig } : {}),
        require_email_verification: tool.requireEmailVerification,
        headers: tool.headers,
        parameters: tool.parameters,
        request_template: tool.requestTemplate || null,
        response_template: tool.responseTemplate || null,
      };
      return apiRequest<ApiTool>(tool.id ? `/captain/tools/${tool.id}` : "/captain/tools", {
        method: tool.id ? "PATCH" : "POST",
        body,
      });
    },
    onSuccess: (_, { id }) => {
      showSuccess(id ? "Tool updated" : "Tool created");
      reload("tools");
    },
    onError: showError,
  });

  const toggleTool = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      apiRequest(`/captain/tools/${id}`, { method: "PATCH", body: { enabled } }),
    onSuccess: () => reload("tools"),
    onError: showError,
  });

  const deleteTool = useMutation({
    mutationFn: (id: string) => apiRequest(`/captain/tools/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      showSuccess("Tool deleted");
      reload("tools");
    },
    onError: showError,
  });

  const testTool = useMutation({
    mutationFn: ({ id, params }: { id: string; params?: Record<string, string> }) =>
      apiRequest<{ ok: boolean; status: number | null; status_text?: string; preview: string; error?: string }>(
        `/captain/tools/${id}/test`,
        { method: "POST", body: { ...(params ? { params } : {}) } },
      ),
    onError: showError,
  });

  // --- FAQs & Suggestions ---
  const saveFaq = useMutation({
    mutationFn: ({ id, assistantId, question, answer }: { id?: string; assistantId: string; question: string; answer: string }) =>
      apiRequest(id ? `/captain/faqs/${id}` : "/captain/faqs", {
        method: id ? "PATCH" : "POST",
        body: id ? { question, answer } : { assistant_id: assistantId, question, answer },
      }),
    onSuccess: (_, { id }) => {
      showSuccess(id ? "FAQ updated" : "FAQ created");
      reload("faqs", "summary");
    },
    onError: showError,
  });

  const deleteFaqs = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => apiRequest(`/captain/faqs/${id}`, { method: "DELETE" })));
    },
    onSuccess: () => {
      showSuccess("FAQ deleted");
      reload("faqs", "summary");
    },
    onError: showError,
  });

  const updateSuggestion = useMutation({
    mutationFn: ({ id, question, answer }: { id: string; question: string; answer: string }) =>
      apiRequest(`/captain/faqs/${id}`, { method: "PATCH", body: { question, answer } }),
    onSuccess: () => reload("faqs"),
    onError: showError,
  });

  const approveSuggestion = useMutation({
    mutationFn: ({ id, question, answer }: { id: string; question: string; answer: string }) =>
      apiRequest(`/captain/faqs/${id}/approve`, { method: "POST", body: { question, answer } }),
    onSuccess: () => {
      showSuccess("FAQ approved");
      reload("faqs", "summary");
    },
    onError: showError,
  });

  const dismissSuggestion = useMutation({
    mutationFn: (id: string) => apiRequest(`/captain/faqs/${id}/reject`, { method: "POST" }),
    onSuccess: () => reload("faqs", "summary"),
    onError: showError,
  });

  // --- Documents ---
  const addUrlDocument = useMutation({
    mutationFn: ({ assistantId, url, name }: { assistantId: string; url: string; name: string }) =>
      apiRequest("/captain/documents", {
        method: "POST",
        body: { assistant_id: assistantId, source_type: "url", url, name },
      }),
    onSuccess: () => {
      showSuccess("Document added");
      reload("documents", "summary");
    },
    onError: showError,
  });

  const addTextDocument = useMutation({
    mutationFn: ({ assistantId, name, content }: { assistantId: string; name: string; content: string }) =>
      apiRequest("/captain/documents", {
        method: "POST",
        body: { assistant_id: assistantId, source_type: "text", name, content },
      }),
    onSuccess: () => {
      showSuccess("Document added");
      reload("documents", "summary");
    },
    onError: showError,
  });

  const uploadDocument = useMutation({
    mutationFn: ({ assistantId, file, name }: { assistantId: string; file: File; name: string }) => {
      const form = new FormData();
      form.append("assistant_id", assistantId);
      if (name) form.append("name", name);
      form.append("file", file);
      return apiRequest("/captain/documents/upload", { method: "POST", body: form });
    },
    onSuccess: () => {
      showSuccess("Document uploaded");
      reload("documents", "summary");
    },
    onError: showError,
  });

  const refreshDocuments = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => apiRequest(`/captain/documents/${id}/refresh`, { method: "POST" })));
    },
    onSuccess: () => {
      showSuccess("Documents refreshed");
      reload("documents");
    },
    onError: showError,
  });

  const deleteDocuments = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => apiRequest(`/captain/documents/${id}`, { method: "DELETE" })));
    },
    onSuccess: () => {
      showSuccess("Document deleted");
      reload("documents", "summary");
    },
    onError: showError,
  });

  const resyncKnowledge = useMutation({
    mutationFn: (assistantId?: string) =>
      apiRequest<{ ok: boolean; enabled: boolean; faqs_synced: number; documents_synced: number; failed: number }>(
        "/captain/knowledge/resync",
        { method: "POST", body: assistantId ? { assistant_id: assistantId } : {} },
      ),
    onSuccess: (res) => {
      if (!res.enabled) showSuccess("Saved locally (AI service sync is currently off)");
      else showSuccess(`Synced ${res.faqs_synced} FAQs and ${res.documents_synced} documents`);
      reload("documents", "faqs", "summary");
    },
    onError: showError,
  });

  return {
    createAssistant: (data: { name: string; description: string; productName: string }) =>
      createAssistant.mutateAsync(data).then(() => true, () => false),
    updateAssistant: (id: string, changes: Partial<Assistant>) =>
      updateAssistant.mutateAsync({ id, changes }).then(() => true, () => false),
    deleteAssistant: (id: string) => deleteAssistant.mutate(id),
    attachInbox: (assistantId: string, inboxId: string) => attachInbox.mutate({ assistantId, inboxId }),
    detachInbox: (assistantId: string, inboxId: string) => detachInbox.mutate({ assistantId, inboxId }),
    addRules: (assistantId: string, kind: "guardrail" | "guideline", contents: string[]) =>
      addRules.mutate({ assistantId, kind, contents }),
    updateRule: (assistantId: string, id: string, content: string) =>
      updateRule.mutate({ assistantId, id, content }),
    deleteRules: (assistantId: string, ids: string[]) => deleteRules.mutate({ assistantId, ids }),
    saveScenario: (data: { assistantId: string; id?: string; title: string; description: string; instruction: string }) =>
      saveScenario.mutateAsync(data).then(() => true, () => false),
    toggleScenario: (assistantId: string, id: string, enabled: boolean) =>
      toggleScenario.mutate({ assistantId, id, enabled }),
    deleteScenarios: (assistantId: string, ids: string[]) => deleteScenarios.mutate({ assistantId, ids }),
    saveTool: (tool: Omit<CustomTool, "id" | "enabled"> & { id?: string }) =>
      saveTool.mutateAsync(tool).then(() => true, () => false),
    toggleTool: (id: string, enabled: boolean) => toggleTool.mutate({ id, enabled }),
    deleteTool: (id: string) => deleteTool.mutate(id),
    testTool: testTool.mutateAsync,
    isTestingTool: testTool.isPending,
    saveFaq: (data: { id?: string; assistantId: string; question: string; answer: string }) =>
      saveFaq.mutateAsync(data).then(() => true, () => false),
    deleteFaqs: (ids: string[]) => deleteFaqs.mutate(ids),
    updateSuggestion: (id: string, changes: { question: string; answer: string }) =>
      updateSuggestion.mutate({ id, ...changes }),
    approveSuggestion: (id: string, changes: { question: string; answer: string }) =>
      approveSuggestion.mutate({ id, ...changes }),
    dismissSuggestion: (id: string) => dismissSuggestion.mutate(id),
    addUrlDocument: (data: { assistantId: string; url: string; name: string }) =>
      addUrlDocument.mutateAsync(data).then(() => true, () => false),
    addTextDocument: (data: { assistantId: string; name: string; content: string }) =>
      addTextDocument.mutateAsync(data).then(() => true, () => false),
    uploadDocument: (data: { assistantId: string; file: File; name: string }) =>
      uploadDocument.mutateAsync(data).then(() => true, () => false),
    refreshDocuments: (ids: string[]) => refreshDocuments.mutate(ids),
    deleteDocuments: (ids: string[]) => deleteDocuments.mutate(ids),
    resyncKnowledge: (assistantId?: string) => resyncKnowledge.mutate(assistantId),
    isResyncing: resyncKnowledge.isPending,
    isSaving:
      createAssistant.isPending ||
      updateAssistant.isPending ||
      saveTool.isPending ||
      saveFaq.isPending ||
      saveScenario.isPending ||
      addUrlDocument.isPending ||
      uploadDocument.isPending,
  };
}
