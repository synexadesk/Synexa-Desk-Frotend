import { commentReviewStore } from "@/features/comment-review/server/comment-review-store";
import { getActor, handle, parseSettingsInput, requireAdmin } from "@/features/comment-review/server/http";

export const GET = handle((req) => {
  getActor(req);
  return commentReviewStore.getSettings();
});

export const PUT = handle(async (req) => {
  const actor = requireAdmin(req);
  return commentReviewStore.updateSettings(parseSettingsInput(await req.json()), actor);
});
