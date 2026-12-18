"use client";

import type { CaptainDocument } from "@/types";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";

// "last updated 2d ago" / "updating..." / "Failed to sync  Retry refresh"
export function DocumentSyncStatus({ doc, onRetry }: { doc: CaptainDocument; onRetry: () => void }) {
  if (doc.status === null) {
    return (
      <span>
        Added <TimeAgo date={doc.createdAt} />
      </span>
    );
  }

  if (doc.status === "updating") {
    return (
      <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
        <span className="material-symbols-outlined text-[13px] animate-spin">progress_activity</span>
        updating...
      </span>
    );
  }

  if (doc.status === "failed") {
    return (
      <span className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
        <span title={doc.failReason}>Failed to sync{doc.failReason ? ` · ${doc.failReason}` : ""}</span>
        <button type="button" onClick={onRetry} className="font-semibold underline cursor-pointer">
          Retry refresh
        </button>
      </span>
    );
  }

  return (
    <span className={doc.status === "needs_update" ? "text-amber-600 dark:text-amber-400" : ""}>
      {doc.status === "needs_update" && "Needs update · "}last updated <TimeAgo date={doc.updatedAt} />
    </span>
  );
}
