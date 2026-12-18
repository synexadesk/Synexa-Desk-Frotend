import { CommentsHeader, StatusGuide } from "@/features/comment-review/components";

export default function StatusGuidePage() {
  return (
    <div className="h-full flex flex-col">
      <CommentsHeader
        title="Status Guide"
        description="What each comment status means and what to do with it. For agents and developers."
      />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-5">
          <StatusGuide />
        </div>
      </div>
    </div>
  );
}
