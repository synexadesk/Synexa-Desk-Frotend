// Domain models for the "Comment to Review" page (social post comments).

export type CommentPlatform = "instagram" | "facebook" | "tiktok";

export type CommentStatus =
  | "new" // AI did not act yet (low confidence / unclear) and nobody owns it
  | "ai_replied" // AI posted a public reply
  | "assigned" // a human agent owns it (scam, vulgar, complaint, question, order issue, or assigned by hand)
  | "resolved" // done, nothing left to do
  | "hidden" // hidden from the public post
  | "deleted"; // removed from the post, kept as a record

export type CommentIntent =
  | "positive"
  | "price"
  | "question"
  | "order_issue"
  | "complaint"
  | "scam"
  | "vulgar"
  | "unclear";

export type CommentSentiment = "positive" | "neutral" | "negative";

export type AccessRole = "admin" | "agent";

export type AiTone = "friendly" | "professional" | "casual";

/** What the AI does when a rule fires. */
export type RuleAction =
  | "public_reply" // posts a public reply
  | "escalate" // stays silent, assigns to a human
  | "escalate_moderate" // escalates and surfaces Hide / Delete prominently
  | "needs_review"; // stays silent

export interface Agent {
  id: string;
  name: string;
  initials: string;
  role: AccessRole;
  avatarUrl?: string;
}

export interface SocialPost {
  id: string;
  platform: CommentPlatform;
  caption: string;
  thumbnailUrl: string;
  campaign: string;
  url: string;
  publishedAt: string;
}

export interface ThreadReply {
  id: string;
  author: string;
  /** customer = original thread participant, ai / agent = brand replies */
  kind: "customer" | "ai" | "agent";
  body: string;
  createdAt: string;
}

export interface CommentNote {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface AiDecision {
  intent: CommentIntent;
  sentiment: CommentSentiment;
  /** 0–100 */
  confidence: number;
  action: RuleAction;
  ruleId: string | null;
  reason: string;
  /** Text the AI posted or would post, if any */
  replyText?: string;
  blockedTopic?: string;
}

export interface SocialComment {
  id: string;
  platform: CommentPlatform;
  postId: string;
  author: { handle: string; name: string; avatarUrl?: string };
  body: string;
  status: CommentStatus;
  ai: AiDecision;
  assigneeId: string | null;
  thread: ThreadReply[];
  notes: CommentNote[];
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
}

export interface SocialCommentDetail extends SocialComment {
  post: SocialPost;
}

export interface RoutingRule {
  id: string;
  intent: CommentIntent;
  action: RuleAction;
  /** 0–100 */
  threshold: number;
  platform: CommentPlatform | "all";
  enabled: boolean;
}

export interface AiSettings {
  /** Global minimum confidence (0–100) for the AI to act at all */
  minConfidence: number;
  blockedTopics: string[];
  tone: AiTone;
}

export type AuditEntity = "comment" | "rule" | "settings";

export interface AuditLogEntry {
  id: string;
  actor: { id: string; name: string; role: AccessRole | "system" };
  entity: AuditEntity;
  entityId: string;
  action: string;
  summary: string;
  createdAt: string;
}

export interface CommentFilters {
  platforms: CommentPlatform[];
  statuses: CommentStatus[];
  intents: CommentIntent[];
  sentiments: CommentSentiment[];
  confidenceMin: number;
  confidenceMax: number;
  postId: string | null;
  campaign: string | null;
  /** agent id, "unassigned", or null for any */
  assignee: string | null;
  search: string;
  dateFrom: string | null;
  dateTo: string | null;
}

export type CommentActionType =
  | "reply"
  | "assign"
  | "hide"
  | "delete"
  | "ignore"
  | "resolve"
  | "restore"; // bring back a hidden / deleted comment

export type BulkActionType = Extract<CommentActionType, "assign" | "hide" | "delete" | "ignore" | "resolve">;

export interface CommentActionPayload {
  type: CommentActionType;
  text?: string;
  assigneeId?: string | null;
}

export interface CommentReviewMeta {
  posts: SocialPost[];
  agents: Agent[];
  campaigns: string[];
}

export interface RuleTestResult {
  decision: AiDecision;
  resultingStatus: CommentStatus;
  rule: RoutingRule | null;
}

export interface AuditLogQuery {
  actorId?: string;
  dateFrom?: string;
  dateTo?: string;
}
