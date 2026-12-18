import type {
  AiTone,
  CommentFilters,
  CommentIntent,
  CommentPlatform,
  CommentSentiment,
  CommentStatus,
  RuleAction,
} from "@/types";

interface StatusMeta {
  label: string;
  /** Tailwind classes for the badge (bg + text + border) */
  badge: string;
  dot: string;
  /** What the status means */
  description: string;
  /** What sets this status */
  appliedWhen: string;
  /** What the agent should do next */
  agentTodo: string;
  /** Which filter-icon view the comment shows up in */
  shownIn: string;
}

export const STATUS_META: Record<CommentStatus, StatusMeta> = {
  new: {
    label: "New",
    badge: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
    dot: "bg-sky-500",
    description: "The comment came in, but the AI did not act and nobody owns it yet.",
    appliedWhen: "AI confidence is below the threshold, the intent is unclear, no rule matches, or a hidden / deleted comment is restored.",
    agentTodo: "Read it, then reply publicly, assign it to someone, or delete it. Private chats (DMs) are handled in Tickets.",
    shownIn: "Needs Human",
  },
  ai_replied: {
    label: "AI Replied",
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
    dot: "bg-emerald-500",
    description: "The AI posted a public reply on the comment.",
    appliedWhen: "A public-reply rule fires (positive comment, price / availability) with confidence above its threshold.",
    agentTodo: "Check the AI reply. Approve it if it's right, or override it with your own reply.",
    shownIn: "AI Handled",
  },
  assigned: {
    label: "Assigned",
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
    dot: "bg-amber-500",
    description: "A human agent owns this comment. The AI stays silent.",
    appliedWhen: "Scam, vulgar or complaint comments, questions and order issues, a blocked topic is mentioned, or an agent assigns the comment.",
    agentTodo: "The assignee replies publicly, hides or deletes it, then marks it resolved. If the customer needs a private chat, continue in Tickets.",
    shownIn: "Needs Human",
  },
  resolved: {
    label: "Resolved",
    badge: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25",
    dot: "bg-teal-500",
    description: "Done. Nothing left to do on this comment.",
    appliedWhen: "An agent replies publicly, approves the AI's reply, or clicks Mark resolved.",
    agentTodo: "Nothing.",
    shownIn: "All comments",
  },
  hidden: {
    label: "Hidden",
    badge: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25",
    dot: "bg-violet-500",
    description: "Hidden from the public post. The person who wrote it can still see it.",
    appliedWhen: "An agent clicks Hide.",
    agentTodo: "Nothing. Click Restore if it was hidden by mistake.",
    shownIn: "Deleted / Hidden",
  },
  deleted: {
    label: "Deleted",
    badge: "bg-stone-500/10 text-stone-600 dark:text-stone-300 border-stone-500/30 line-through",
    dot: "bg-stone-500",
    description: "Removed from the post. Kept here as a record.",
    appliedWhen: "An agent clicks Delete.",
    agentTodo: "Nothing. Click Restore if it was deleted by mistake.",
    shownIn: "Deleted / Hidden",
  },
};

// Views in the filter icon menu on All Comments, and which statuses each one shows
export type CommentView = "all" | "needs_human" | "ai_handled" | "removed";

export const COMMENT_VIEWS: { id: CommentView; label: string; icon: string; statuses: CommentStatus[] }[] = [
  { id: "all", label: "All comments", icon: "list", statuses: ["new", "ai_replied", "assigned", "resolved"] },
  { id: "needs_human", label: "Needs Human", icon: "support_agent", statuses: ["new", "assigned"] },
  { id: "ai_handled", label: "AI Handled", icon: "smart_toy", statuses: ["ai_replied"] },
  { id: "removed", label: "Deleted / Hidden", icon: "delete", statuses: ["hidden", "deleted"] },
];

export const STATUS_ORDER = Object.keys(STATUS_META) as CommentStatus[];

export const INTENT_META: Record<CommentIntent, { label: string; chip: string }> = {
  positive: { label: "Positive", chip: "text-emerald-700 dark:text-emerald-300 bg-emerald-500/10" },
  price: { label: "Price", chip: "text-sky-700 dark:text-sky-300 bg-sky-500/10" },
  question: { label: "Question", chip: "text-indigo-700 dark:text-indigo-300 bg-indigo-500/10" },
  order_issue: { label: "Order issue", chip: "text-amber-700 dark:text-amber-300 bg-amber-500/10" },
  complaint: { label: "Complaint", chip: "text-orange-700 dark:text-orange-300 bg-orange-500/10" },
  scam: { label: "Scam", chip: "text-rose-700 dark:text-rose-300 bg-rose-500/10" },
  vulgar: { label: "Vulgar", chip: "text-rose-700 dark:text-rose-300 bg-rose-500/10" },
  unclear: { label: "Unclear", chip: "text-zinc-600 dark:text-zinc-300 bg-zinc-500/10" },
};

export const INTENT_ORDER = Object.keys(INTENT_META) as CommentIntent[];

export const SENTIMENT_META: Record<CommentSentiment, { label: string; icon: string; tone: string }> = {
  positive: { label: "Positive", icon: "sentiment_satisfied", tone: "text-emerald-600 dark:text-emerald-400" },
  neutral: { label: "Neutral", icon: "sentiment_neutral", tone: "text-theme-text-muted" },
  negative: { label: "Negative", icon: "sentiment_dissatisfied", tone: "text-rose-600 dark:text-rose-400" },
};

export const SENTIMENT_ORDER = Object.keys(SENTIMENT_META) as CommentSentiment[];

export const PLATFORM_META: Record<CommentPlatform, { label: string }> = {
  instagram: { label: "Instagram" },
  facebook: { label: "Facebook" },
  tiktok: { label: "TikTok" },
};

export const PLATFORM_ORDER = Object.keys(PLATFORM_META) as CommentPlatform[];

export const RULE_ACTION_META: Record<RuleAction, { label: string; resultingStatus: CommentStatus; description: string }> = {
  public_reply: {
    label: "Public reply",
    resultingStatus: "ai_replied",
    description: "Posts a public reply.",
  },
  escalate: {
    label: "Silent, assign human",
    resultingStatus: "assigned",
    description: "Stays silent and assigns to a human.",
  },
  escalate_moderate: {
    label: "Silent, assign human + delete option",
    resultingStatus: "assigned",
    description: "Stays silent, assigns to a human and shows Delete / Hide first.",
  },
  needs_review: {
    label: "Silent, leave for human",
    resultingStatus: "new",
    description: "Stays silent and leaves it in Needs Human.",
  },
};

export const RULE_ACTION_ORDER = Object.keys(RULE_ACTION_META) as RuleAction[];

export const TONE_OPTIONS: { value: AiTone; label: string; sample: string }[] = [
  { value: "friendly", label: "Friendly", sample: "Thank you so much! We're so glad you love it 💛" },
  { value: "professional", label: "Professional", sample: "Thank you for your kind words. We appreciate your support." },
  { value: "casual", label: "Casual", sample: "Aww thanks! Glad you're vibing with it 🔥" },
];

/** Intents whose comments should surface moderation actions prominently. */
export const MODERATION_INTENTS: CommentIntent[] = ["scam", "vulgar"];

export const DEFAULT_FILTERS: CommentFilters = {
  platforms: [],
  statuses: [],
  intents: [],
  sentiments: [],
  confidenceMin: 0,
  confidenceMax: 100,
  postId: null,
  campaign: null,
  assignee: null,
  search: "",
  dateFrom: null,
  dateTo: null,
};

export const UNASSIGNED = "unassigned";
