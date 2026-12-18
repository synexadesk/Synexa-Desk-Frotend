// In-memory store backing the /api/comment-review route handlers.
// Only the AI rules + AI settings still use it (the comments themselves come from the Nest service).

import type {
  AccessRole,
  AiSettings,
  AuditEntity,
  AuditLogEntry,
  AuditLogQuery,
  BulkActionType,
  CommentActionPayload,
  CommentFilters,
  CommentReviewMeta,
  CommentStatus,
  RoutingRule,
  SocialComment,
  SocialCommentDetail,
  ThreadReply,
} from "@/types";
import { INTENT_META, PLATFORM_META, RULE_ACTION_META, STATUS_META, UNASSIGNED } from "../constants";
import { routeComment } from "../lib/routing-engine";
import { DEFAULT_RULES, DEFAULT_SETTINGS, SEED_AGENTS, SEED_COMMENTS, SEED_POSTS } from "./mock-data";

export interface Actor {
  id: string;
  name: string;
  role: AccessRole;
}

export class StoreError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const SYSTEM_ACTOR = { id: "system_ai", name: "AI Autopilot", role: "system" as const };
// Assigning one of these to a person moves it to "assigned" (a human takes over)
const ASSIGNABLE_STATUSES: CommentStatus[] = ["new", "ai_replied"];

let idCounter = 0;
const nextId = (prefix: string) => `${prefix}_${Date.now().toString(36)}${(idCounter++).toString(36)}`;
const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

class CommentReviewStore {
  private comments = new Map<string, SocialComment>();
  private rules: RoutingRule[] = DEFAULT_RULES.map((r) => ({ ...r }));
  private settings: AiSettings = { ...DEFAULT_SETTINGS, blockedTopics: [...DEFAULT_SETTINGS.blockedTopics] };
  private audit: AuditLogEntry[] = [];
  private escalationCursor = 0;

  constructor() {
    this.seed();
  }

  // ---------------------------------------------------------------- comments

  listComments(filters: CommentFilters): SocialComment[] {
    const postsById = new Map(SEED_POSTS.map((p) => [p.id, p]));
    const q = filters.search.trim().toLowerCase();
    const from = filters.dateFrom ? new Date(filters.dateFrom).getTime() : null;
    // dateTo is inclusive of the whole day
    const to = filters.dateTo ? new Date(filters.dateTo).getTime() + 86_399_999 : null;

    return [...this.comments.values()]
      .filter((c) => {
        if (filters.platforms.length && !filters.platforms.includes(c.platform)) return false;
        if (filters.statuses.length && !filters.statuses.includes(c.status)) return false;
        if (filters.intents.length && !filters.intents.includes(c.ai.intent)) return false;
        if (filters.sentiments.length && !filters.sentiments.includes(c.ai.sentiment)) return false;
        if (c.ai.confidence < filters.confidenceMin || c.ai.confidence > filters.confidenceMax) return false;
        if (filters.postId && c.postId !== filters.postId) return false;
        if (filters.campaign && postsById.get(c.postId)?.campaign !== filters.campaign) return false;
        if (filters.assignee === UNASSIGNED && c.assigneeId) return false;
        if (filters.assignee && filters.assignee !== UNASSIGNED && c.assigneeId !== filters.assignee) return false;
        const created = new Date(c.createdAt).getTime();
        if (from !== null && created < from) return false;
        if (to !== null && created > to) return false;
        if (q) {
          const haystack = `${c.body} ${c.author.name} ${c.author.handle}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getComment(id: string): SocialCommentDetail {
    const comment = this.requireComment(id);
    const post = SEED_POSTS.find((p) => p.id === comment.postId);
    if (!post) throw new StoreError(404, "Post not found");
    return { ...comment, post };
  }

  applyAction(id: string, payload: CommentActionPayload, actor: Actor): SocialCommentDetail {
    this.mutateComment(id, payload, actor);
    return this.getComment(id);
  }

  bulkAction(ids: string[], type: BulkActionType, assigneeId: string | null | undefined, actor: Actor) {
    // Validate everything first so a bulk action is all-or-nothing.
    const targets = ids.map((id) => this.requireComment(id));
    const deleted = targets.filter((c) => c.status === "deleted");
    if (deleted.length) {
      throw new StoreError(409, `${deleted.length} selected comment(s) are already deleted.`);
    }
    for (const c of targets) this.mutateComment(c.id, { type, assigneeId }, actor);
    return { updated: targets.length };
  }

  addNote(id: string, body: string, actor: Actor): SocialCommentDetail {
    const comment = this.requireComment(id);
    const text = body.trim();
    if (!text) throw new StoreError(400, "Note cannot be empty");
    comment.notes = [
      ...comment.notes,
      { id: nextId("note"), authorId: actor.id, authorName: actor.name, body: text, createdAt: new Date().toISOString() },
    ];
    comment.updatedAt = new Date().toISOString();
    this.log(actor, "comment", id, "note.added", `Added an internal note on @${comment.author.handle}'s comment`);
    return this.getComment(id);
  }

  // ---------------------------------------------------------------- rules

  listRules() {
    return this.rules;
  }

  createRule(input: Omit<RoutingRule, "id">, actor: Actor): RoutingRule {
    const rule: RoutingRule = { ...input, id: nextId("rule") };
    this.rules = [...this.rules, rule];
    this.log(actor, "rule", rule.id, "rule.created", `Created rule: ${describeRule(rule)}`);
    return rule;
  }

  updateRule(id: string, patch: Partial<Omit<RoutingRule, "id">>, actor: Actor): RoutingRule {
    const existing = this.rules.find((r) => r.id === id);
    if (!existing) throw new StoreError(404, "Rule not found");
    const updated = { ...existing, ...patch };
    this.rules = this.rules.map((r) => (r.id === id ? updated : r));

    const changes = (Object.keys(patch) as (keyof RoutingRule)[])
      .filter((k) => existing[k] !== updated[k])
      .map((k) => `${k}: ${String(existing[k])} → ${String(updated[k])}`);
    if (changes.length) {
      this.log(actor, "rule", id, "rule.updated", `Updated ${INTENT_META[updated.intent].label} rule (${changes.join(", ")})`);
    }
    return updated;
  }

  deleteRule(id: string, actor: Actor) {
    const existing = this.rules.find((r) => r.id === id);
    if (!existing) throw new StoreError(404, "Rule not found");
    this.rules = this.rules.filter((r) => r.id !== id);
    this.log(actor, "rule", id, "rule.deleted", `Deleted rule: ${describeRule(existing)}`);
  }

  testRule(text: string, platform: SocialComment["platform"]) {
    return routeComment({ text, platform, rules: this.rules, settings: this.settings });
  }

  // ---------------------------------------------------------------- settings

  getSettings() {
    return this.settings;
  }

  updateSettings(patch: Partial<AiSettings>, actor: Actor): AiSettings {
    const prev = this.settings;
    const next: AiSettings = {
      ...prev,
      ...patch,
      blockedTopics: patch.blockedTopics
        ? [...new Set(patch.blockedTopics.map((t) => t.trim()).filter(Boolean))]
        : prev.blockedTopics,
    };
    this.settings = next;

    const changes: string[] = [];
    if (prev.minConfidence !== next.minConfidence) changes.push(`min confidence ${prev.minConfidence}% → ${next.minConfidence}%`);
    if (prev.tone !== next.tone) changes.push(`tone ${prev.tone} → ${next.tone}`);
    const added = next.blockedTopics.filter((t) => !prev.blockedTopics.includes(t));
    const removed = prev.blockedTopics.filter((t) => !next.blockedTopics.includes(t));
    if (added.length) changes.push(`blocked topics added: ${added.join(", ")}`);
    if (removed.length) changes.push(`blocked topics removed: ${removed.join(", ")}`);
    if (changes.length) this.log(actor, "settings", "ai_settings", "settings.updated", `Updated AI settings (${changes.join("; ")})`);
    return next;
  }

  // ---------------------------------------------------------------- meta & audit

  getMeta(): CommentReviewMeta {
    return {
      posts: SEED_POSTS,
      agents: SEED_AGENTS,
      campaigns: [...new Set(SEED_POSTS.map((p) => p.campaign))].sort(),
    };
  }

  listAudit(query: AuditLogQuery): AuditLogEntry[] {
    const from = query.dateFrom ? new Date(query.dateFrom).getTime() : null;
    const to = query.dateTo ? new Date(query.dateTo).getTime() + 86_399_999 : null;
    return this.audit.filter((e) => {
      if (query.actorId && e.actor.id !== query.actorId) return false;
      const t = new Date(e.createdAt).getTime();
      if (from !== null && t < from) return false;
      if (to !== null && t > to) return false;
      return true;
    });
  }

  // ---------------------------------------------------------------- internals

  private requireComment(id: string) {
    const comment = this.comments.get(id);
    if (!comment) throw new StoreError(404, "Comment not found");
    return comment;
  }

  /** Status transition table lives here so UI, bulk and single actions agree. */
  private mutateComment(id: string, payload: CommentActionPayload, actor: Actor) {
    const comment = this.requireComment(id);
    if (comment.status === "deleted" && payload.type !== "restore") {
      throw new StoreError(409, "Deleted comments can only be restored");
    }

    const now = new Date().toISOString();
    const prevStatus = comment.status;
    const who = `@${comment.author.handle}`;
    let summary: string;

    switch (payload.type) {
      case "reply": {
        const text = payload.text?.trim();
        if (!text) throw new StoreError(400, "Reply text is required");
        const reply: ThreadReply = { id: nextId("reply"), author: actor.name, kind: "agent", body: text, createdAt: now };
        comment.thread = [...comment.thread, reply];
        // A public reply from a human finishes the comment
        comment.status = "resolved";
        comment.resolvedAt = now;
        const overrode = prevStatus === "ai_replied" ? "Overrode the AI and " : "";
        summary = `${overrode}replied publicly to ${who}`;
        break;
      }
      case "assign": {
        const assigneeId = payload.assigneeId ?? null;
        const agent = assigneeId ? SEED_AGENTS.find((a) => a.id === assigneeId) : null;
        if (assigneeId && !agent) throw new StoreError(400, "Unknown assignee");
        comment.assigneeId = assigneeId;
        // Giving it to a person = a human takes over. Removing the person sends it back to "new".
        if (assigneeId && ASSIGNABLE_STATUSES.includes(comment.status)) comment.status = "assigned";
        if (!assigneeId && comment.status === "assigned") comment.status = "new";
        summary = agent ? `Assigned ${who}'s comment to ${agent.name}` : `Unassigned ${who}'s comment`;
        break;
      }
      case "hide":
        comment.status = "hidden";
        summary = `Hid ${who}'s comment`;
        break;
      case "delete":
        comment.status = "deleted";
        summary = `Deleted ${who}'s comment`;
        break;
      case "ignore":
      case "resolve":
        if (comment.status === "resolved") throw new StoreError(409, "Comment is already resolved");
        comment.status = "resolved";
        comment.resolvedAt = now;
        summary = prevStatus === "ai_replied" ? `Approved the AI's reply to ${who}` : `Resolved ${who}'s comment`;
        break;
      case "restore":
        if (comment.status !== "hidden" && comment.status !== "deleted") {
          throw new StoreError(409, "Only hidden or deleted comments can be restored");
        }
        comment.status = comment.assigneeId ? "assigned" : "new";
        summary = `Restored ${who}'s comment`;
        break;
      default:
        throw new StoreError(400, "Unknown action");
    }

    comment.updatedAt = now;
    if (prevStatus !== comment.status) {
      summary += ` (status: ${STATUS_META[prevStatus].label} → ${STATUS_META[comment.status].label})`;
    }
    this.log(actor, "comment", id, `comment.${payload.type}`, summary);
  }

  private log(actor: Actor | typeof SYSTEM_ACTOR, entity: AuditEntity, entityId: string, action: string, summary: string, at?: string) {
    this.audit.unshift({
      id: nextId("audit"),
      actor: { id: actor.id, name: actor.name, role: actor.role },
      entity,
      entityId,
      action,
      summary,
      createdAt: at ?? new Date().toISOString(),
    });
  }

  private nextEscalationAgent() {
    const agents = SEED_AGENTS.filter((a) => a.role === "agent");
    return agents[this.escalationCursor++ % agents.length].id;
  }

  private seed() {
    for (const s of [...SEED_COMMENTS].reverse()) {
      const createdAt = minutesAgo(s.minutesAgo);
      const { decision, resultingStatus } = routeComment({
        text: s.body,
        platform: s.platform,
        authorName: s.name,
        rules: this.rules,
        settings: this.settings,
      });

      const thread: ThreadReply[] = [];
      const replyAt = minutesAgo(Math.max(0, s.minutesAgo - 1));
      if (!s.status || s.status !== "new") {
        if (decision.action === "public_reply" && decision.replyText) {
          thread.push({ id: nextId("reply"), author: "AI Autopilot", kind: "ai", body: decision.replyText, createdAt: replyAt });
        }
      }
      if (s.followUp) {
        thread.push({ id: nextId("reply"), author: s.name, kind: "customer", body: s.followUp, createdAt: minutesAgo(Math.max(0, s.minutesAgo - 3)) });
      }
      if (s.humanReply) {
        thread.push({ id: nextId("reply"), author: "Usman Ali", kind: "agent", body: s.humanReply, createdAt: minutesAgo(Math.max(0, s.minutesAgo - 10)) });
      }

      const status = s.status ?? resultingStatus;
      const autoAssignee = resultingStatus === "assigned" && !s.status ? this.nextEscalationAgent() : null;

      const comment: SocialComment = {
        id: s.id,
        platform: s.platform,
        postId: s.postId,
        author: { handle: s.handle, name: s.name },
        body: s.body,
        status,
        ai: decision,
        assigneeId: s.assigneeId ?? autoAssignee,
        thread,
        notes: s.note
          ? [{ id: nextId("note"), authorId: "usr_alex_mercer", authorName: "Alex Mercer", body: s.note, createdAt: minutesAgo(Math.max(0, s.minutesAgo - 5)) }]
          : [],
        createdAt,
        updatedAt: createdAt,
        resolvedAt: s.resolved ? minutesAgo(Math.max(0, s.minutesAgo - 12)) : null,
      };
      this.comments.set(comment.id, comment);

      if (status !== "new") {
        this.log(
          SYSTEM_ACTOR,
          "comment",
          comment.id,
          "comment.routed",
          `Routed @${s.handle}'s ${PLATFORM_META[s.platform].label} comment as ${INTENT_META[decision.intent].label} (${decision.confidence}%) → ${STATUS_META[resultingStatus].label}`,
          replyAt
        );
      }
    }
  }
}

function describeRule(rule: RoutingRule) {
  const platform = rule.platform === "all" ? "all platforms" : PLATFORM_META[rule.platform].label;
  return `${INTENT_META[rule.intent].label} → ${RULE_ACTION_META[rule.action].label} at ≥${rule.threshold}% on ${platform}`;
}

// Preserve instance across Next.js hot reloads in development
const globalForStore = globalThis as unknown as { commentReviewStore?: CommentReviewStore };
export const commentReviewStore = globalForStore.commentReviewStore ?? new CommentReviewStore();
if (process.env.NODE_ENV !== "production") {
  globalForStore.commentReviewStore = commentReviewStore;
}
