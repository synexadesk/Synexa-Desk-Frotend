import { commentReviewStore } from "@/features/comment-review/server/comment-review-store";
import { handle, parseRuleInput, requireAdmin } from "@/features/comment-review/server/http";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle<Ctx>(async (req, { params }) => {
  const actor = requireAdmin(req);
  const { id } = await params;
  return commentReviewStore.updateRule(id, parseRuleInput(await req.json(), true), actor);
});

export const DELETE = handle<Ctx>(async (req, { params }) => {
  const actor = requireAdmin(req);
  const { id } = await params;
  commentReviewStore.deleteRule(id, actor);
  return { ok: true };
});
