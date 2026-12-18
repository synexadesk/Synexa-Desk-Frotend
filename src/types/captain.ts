// Captain = the customer-facing AI assistant (same structure as Chatwoot Captain)

// ---------- Assistant ----------

export interface CaptainRule {
  id: string;
  content: string; // e.g. "Never talk about politics"
}

export interface AudienceCondition {
  id: string;
  attribute: "browser_language" | "conversation_language" | "logged_in" | "email" | "name" | "city";
  operator: "equal_to" | "not_equal_to" | "contains";
  value: string;
}

export interface Assistant {
  id: string;
  name: string;
  description: string;
  productName: string;
  avatarUrl?: string;
  instructions: string;

  // System messages
  handoffMessage: string;
  resolutionMessage: string;

  // Features (toggles)
  features: {
    conversationFaqs: boolean; // generate FAQs from resolved conversations
    memories: boolean; // remember key details about customers
    citations: boolean; // show sources in replies
    contactAttributes: boolean; // can see the customer's name, email...
  };

  // What Captain does when the customer stops replying
  inactivity: {
    mode: "disabled" | "always" | "review"; // wait / always resolve / let Captain review
    minutes: number;
    sendResolutionMessage: boolean;
  };

  audience: {
    mode: "everyone" | "specific";
    match: "all" | "any";
    conditions: AudienceCondition[];
  };

  schedule: "always" | "business_hours" | "outside_business_hours";

  // Review replies before sending: replies wait as drafts until the reviewer sends, edits or discards them
  review: { enabled: boolean; reviewerId: string }; // an agent id, or "anyone"
  emailSignature: string; // HTML added to every email Captain sends

  guardrails: CaptainRule[]; // topics Captain must stay away from
  guidelines: CaptainRule[]; // how replies should sound
}

// ---------- Knowledge ----------

export type DocumentStatus = "updated" | "needs_update" | "updating" | "failed";

export interface CaptainDocument {
  id: string;
  assistantId: string;
  name: string;
  sourceType: "url" | "pdf" | "text"; // web page, PDF file, or text added from the Playground
  url: string; // web page, or the file name for PDFs
  fileSizeMb?: number;
  status: DocumentStatus | null; // PDFs are not refreshed, so null
  failReason?: string;
  content: string; // crawled text
  usedInConversations: number;
  createdAt: string;
  updatedAt: string;
}

export type FaqSource =
  | { type: "document"; documentId: string }
  | { type: "manual"; userName: string }
  | { type: "conversation"; ticketNumber: number };

export interface Faq {
  id: string;
  assistantId: string;
  question: string;
  answer: string;
  source: FaqSource;
  usedInConversations: number;
  updatedAt: string;
}

// Recurring customer questions grouped by Captain, waiting for review
export interface FaqSuggestion {
  id: string;
  assistantId: string;
  question: string;
  answer: string;
  language: string; // "EN", "UR"...
  ticketNumbers: number[]; // source conversations
  createdAt: string;
}

// ---------- Scenarios & tools ----------

export interface Scenario {
  id: string;
  assistantId: string;
  title: string;
  description: string; // when this scenario applies
  instruction: string; // "How to handle" — may contain tool links like [Handoff to Human](tool://handoff)
  enabled: boolean;
}

export interface ToolParameter {
  name: string;
  type: "string" | "number" | "boolean" | "array" | "object";
  description: string;
  required: boolean;
}

export interface CustomTool {
  id: string;
  assistantId: string;
  title: string;
  description: string;
  method: "GET" | "POST";
  endpointUrl: string;
  authType: "none" | "bearer" | "basic" | "api_key";
  authConfig: { token?: string; username?: string; password?: string; headerName?: string; headerValue?: string };
  requireEmailVerification: boolean;
  headers: { name: string; value: string }[];
  parameters: ToolParameter[];
  requestTemplate: string;
  responseTemplate: string;
  enabled: boolean;
  hasKey?: boolean;
  authMeta?: { username?: string; headerName?: string };
}
