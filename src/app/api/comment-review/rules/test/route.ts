import type { CommentPlatform } from "@/types";
import { commentReviewStore, StoreError } from "@/features/comment-review/server/comment-review-store";
import { getActor, handle } from "@/features/comment-review/server/http";
import { PLATFORM_ORDER } from "@/features/comment-review/constants";

// Read-only dry run, so agents may test rules too.
export const POST = handle(async (req) => {
  getActor(req);
  const { text, platform } = (await req.json()) as { text?: unknown; platform?: CommentPlatform };
  if (typeof text !== "string" || !text.trim() || text.length > 2200) throw new StoreError(400, "Enter a sample comment");
  if (!platform || !PLATFORM_ORDER.includes(platform)) throw new StoreError(400, "Invalid platform");
  return commentReviewStore.testRule(text, platform);
});
