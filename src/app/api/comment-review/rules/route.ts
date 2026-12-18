import { commentReviewStore } from "@/features/comment-review/server/comment-review-store";
import { getActor, handle, parseRuleInput, requireAdmin } from "@/features/comment-review/server/http";

export const GET = handle((req) => {
  getActor(req);
  return commentReviewStore.listRules();
});

export const POST = handle(async (req) => {
  const actor = requireAdmin(req);
  return commentReviewStore.createRule(parseRuleInput(await req.json()), actor);
});
