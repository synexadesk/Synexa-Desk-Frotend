// Request helpers for the comment-review route handlers: identity, role
// enforcement, body validation and uniform error responses.

import { NextRequest, NextResponse } from "next/server";
import type {
  AccessRole,
  AiTone,
  CommentIntent,
  CommentPlatform,
  RoutingRule,
  RuleAction,
} from "@/types";
import { INTENT_ORDER, PLATFORM_ORDER, RULE_ACTION_ORDER, TONE_OPTIONS } from "../constants";
import { StoreError, type Actor } from "./comment-review-store";

/**
 * Mock auth: identity comes from headers set by AuthProvider. Replace with
 * session/JWT verification when the real auth service is connected — never
 * trust client-sent roles in production.
 */
export function getActor(req: NextRequest): Actor {
  const id = req.headers.get("x-user-id");
  const role = req.headers.get("x-user-role") as AccessRole | null;
  if (!id || (role !== "admin" && role !== "agent")) {
    throw new StoreError(401, "Not authenticated");
  }
  return { id, role, name: req.headers.get("x-user-name") || id };
}

export function requireAdmin(req: NextRequest): Actor {
  const actor = getActor(req);
  if (actor.role !== "admin") throw new StoreError(403, "Only admins can change rules and AI settings");
  return actor;
}

/** Wraps a handler so thrown StoreErrors become JSON error responses. */
export function handle<Ctx>(fn: (req: NextRequest, ctx: Ctx) => Promise<unknown> | unknown) {
  return async (req: NextRequest, ctx: Ctx) => {
    try {
      const result = await fn(req, ctx);
      return NextResponse.json(result ?? { ok: true });
    } catch (err) {
      if (err instanceof StoreError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      if (err instanceof SyntaxError) {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
      }
      console.error("[comment-review]", err);
      return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
  };
}

const isPercent = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 100;

export function parseRuleInput(body: unknown, partial: true): Partial<Omit<RoutingRule, "id">>;
export function parseRuleInput(body: unknown, partial?: false): Omit<RoutingRule, "id">;
export function parseRuleInput(body: unknown, partial = false) {
  const b = (body ?? {}) as Record<string, unknown>;
  const out: Partial<Omit<RoutingRule, "id">> = {};
  const need = (key: string) => !partial || key in b;

  if (need("intent")) {
    if (!INTENT_ORDER.includes(b.intent as CommentIntent)) throw new StoreError(400, "Invalid intent");
    out.intent = b.intent as CommentIntent;
  }
  if (need("action")) {
    if (!RULE_ACTION_ORDER.includes(b.action as RuleAction)) throw new StoreError(400, "Invalid action");
    out.action = b.action as RuleAction;
  }
  if (need("threshold")) {
    if (!isPercent(b.threshold)) throw new StoreError(400, "Threshold must be between 0 and 100");
    out.threshold = Math.round(b.threshold);
  }
  if (need("platform")) {
    if (b.platform !== "all" && !PLATFORM_ORDER.includes(b.platform as CommentPlatform)) {
      throw new StoreError(400, "Invalid platform");
    }
    out.platform = b.platform as RoutingRule["platform"];
  }
  if (need("enabled")) {
    if (typeof b.enabled !== "boolean") throw new StoreError(400, "enabled must be a boolean");
    out.enabled = b.enabled;
  }
  return out;
}

export function parseSettingsInput(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  const out: { minConfidence?: number; blockedTopics?: string[]; tone?: AiTone } = {};
  if ("minConfidence" in b) {
    if (!isPercent(b.minConfidence)) throw new StoreError(400, "minConfidence must be between 0 and 100");
    out.minConfidence = Math.round(b.minConfidence);
  }
  if ("blockedTopics" in b) {
    if (!Array.isArray(b.blockedTopics) || !b.blockedTopics.every((t) => typeof t === "string" && t.length <= 80)) {
      throw new StoreError(400, "blockedTopics must be a list of short strings");
    }
    out.blockedTopics = b.blockedTopics as string[];
  }
  if ("tone" in b) {
    if (!TONE_OPTIONS.some((t) => t.value === b.tone)) throw new StoreError(400, "Invalid tone");
    out.tone = b.tone as AiTone;
  }
  return out;
}
