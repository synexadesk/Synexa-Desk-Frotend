// Settings (same sections as Chatwoot's Settings tab)
import type { ChannelType } from "./index";

export interface AccountSettings {
  name: string;
  language: string;
  supportEmail: string;
  currency: string;
  autoResolveDays: number; // 0 = off
  autoResolveMessage: string;
  urgentAudioAlert: boolean;
  continuityViaEmail: boolean; // continue chats by email when the customer leaves
  audioTranscription: boolean; // turn voice notes into text
  accountId: number;
  requiredAttributes: string[]; // Conversation workflow: ticket fields to fill before resolving
  sso: { enabled: boolean; ssoUrl: string; certificate: string }; // Security: SAML single sign-on
}

export interface SettingsAgent {
  id: string;
  name: string;
  email: string;
  role: "agent" | "administrator";
  availability: "online" | "busy" | "offline";
  acceptsNewConversations?: boolean; // false = "Work paused", auto-assign skips them (default true)
  displayName?: string;
  avatarUrl?: string;
  verified: boolean; // false = invite not accepted yet
  customRoleId?: string; // Settings → Custom roles (instead of the plain Agent role)
}

export interface Team {
  id: string;
  name: string;
  description: string;
  allowAutoAssign: boolean;
  agentIds: string[];
}

// ---------- Inboxes (shared with Captain → Inboxes) ----------

export interface BusinessDay {
  day: string; // "Monday"
  open: boolean;
  from: string; // "09:00"
  to: string; // "18:00"
}

export interface Inbox {
  id: string;
  name: string;
  channel: ChannelType;
  assistantId: string | null; // Captain assistant answering this inbox (one at a time)
  greetingEnabled: boolean;
  greetingMessage: string;
  csatEnabled: boolean;
  triageMode: "off" | "label" | "close"; // email inboxes: the AI sorts new emails (spam / not support)
  autoAssign: boolean;
  collaboratorIds: string[]; // agents working in this inbox
  businessHours: { enabled: boolean; timezone: string; days: BusinessDay[]; outOfOfficeMessage: string };
  config: Record<string, string>; // channel details, e.g. phone number, page name, website domain
  csat?: { displayType: "emoji" | "star"; message: string };
  preChat?: { enabled: boolean; message: string; fields: PreChatField[] }; // website only
  widget?: WidgetLook; // website only
  imap?: ImapSettings; // email inboxes: read incoming mail
  smtp?: SmtpSettings; // email inboxes: send replies
  emailSignedInWith?: "google" | "microsoft"; // email inboxes: signed in with Google / Microsoft (no passwords)
  channelKey?: string | null; // the provider account (or the widget token / forwarding address)
  connectionStatus?: "pending" | "connected" | "error" | "disconnected";
  lastError?: string | null; // why connecting failed
}

export interface PreChatField {
  key: "name" | "email" | "phone";
  label: string;
  enabled: boolean;
  required: boolean;
}

export interface WidgetLook {
  color: string;
  position: "left" | "right";
  title: string;
  tagline: string;
  replyTime: "minutes" | "hours" | "day";
}

// ---------- Agent assignment, WhatsApp templates, custom roles ----------

export interface AssignmentPolicy {
  id: string;
  name: string;
  method: "round_robin" | "balanced"; // take turns / least busy agent first
  agentCapacity: number; // max open tickets per agent
  inboxIds: string[];
  enabled: boolean;
}

export interface MessageTemplate {
  id: string;
  name: string; // lowercase_with_underscores, like Meta wants
  inboxId: string; // WhatsApp inbox
  category: "marketing" | "utility" | "authentication";
  language: string;
  body: string; // with {{1}}, {{2}} variables
  status: "approved" | "pending" | "rejected"; // Meta's review
}

export interface CustomRole {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

// Email inbox → Configuration (same fields as Chatwoot)
export interface ImapSettings {
  enabled: boolean;
  address: string; // e.g. imap.gmail.com
  port: string; // usually 993
  login: string;
  password: string;
  ssl: boolean;
  auth: "plain" | "login" | "cram-md5";
}

export interface SmtpSettings {
  enabled: boolean;
  address: string; // e.g. smtp.gmail.com
  port: string; // 587 (STARTTLS) or 465 (SSL/TLS)
  login: string;
  password: string;
  domain: string; // e.g. abcfashion.pk
  encryption: "ssl" | "starttls";
  verifyMode: "none" | "peer" | "client_once" | "fail_if_no_peer_cert";
  auth: "plain" | "login" | "cram-md5" | "xoauth" | "xoauth2" | "ntlm" | "gssapi";
}

// ---------- Labels, attributes, canned responses ----------

export interface Label {
  id: string;
  title: string;
  description: string;
  color: string;
  showInSidebar: boolean;
}

export interface CustomAttribute {
  id: string;
  model: "contact" | "conversation";
  displayName: string;
  key: string;
  type: "text" | "number" | "link" | "date" | "list" | "checkbox";
  values: string[]; // options for "list"
  description: string;
  requiredBeforeSolve?: boolean; // conversation attributes: must be filled before the ticket can be solved
}

export interface CannedResponse {
  id: string;
  shortCode: string;
  content: string;
}

// ---------- Automation & macros ----------

export interface AutomationCondition {
  attribute: string; // "status", "priority", "channel", "message"...
  operator: "equal_to" | "not_equal_to" | "contains";
  value: string;
}

export interface AutomationAction {
  type: string; // "assign_agent", "add_label", "send_message"...
  value: string;
}

export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  event: "ticket_created" | "ticket_updated" | "message_created" | "ticket_opened";
  match: "all" | "any";
  conditions: AutomationCondition[];
  actions: AutomationAction[];
  enabled: boolean;
  createdAt: string;
}

export interface Macro {
  id: string;
  name: string;
  visibility: "personal" | "public";
  actions: AutomationAction[];
}

// ---------- Integrations, SLA, audit ----------

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  secret: string | null; // the store's server checks our signature with it
  lastResult: string | null; // "200 OK", "Error: timeout"…
  lastSentAt: string | null;
}

export interface DashboardApp {
  id: string;
  name: string;
  url: string;
}

export interface SlaPolicy {
  id: string;
  name: string;
  description: string;
  firstResponseMinutes: number;
  nextResponseMinutes: number;
  resolutionMinutes: number;
  businessHoursOnly: boolean;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  createdAt: string;
}
