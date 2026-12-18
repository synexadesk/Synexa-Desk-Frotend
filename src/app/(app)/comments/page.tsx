import { CommentsHeader, CommentFilterBar, CommentList, CommentSidePanel, ShadowModeBanner } from "@/features/comment-review/components";

export default function AllCommentsPage() {
  return (
    <div className="h-full flex flex-col">
      <CommentsHeader
        title="All Comments"
        description="Instagram, Facebook and TikTok comments in one place. Use the filter icon for Needs Human, AI Handled and Deleted / Hidden."
      />
      <ShadowModeBanner />
      <CommentFilterBar />
      <div className="flex-1 flex min-h-0">
        <CommentList />
        <CommentSidePanel />
      </div>
    </div>
  );
}
