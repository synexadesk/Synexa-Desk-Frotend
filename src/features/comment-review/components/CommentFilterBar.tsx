"use client";

import { useEffect, useState } from "react";
import type { CommentIntent, CommentPlatform, CommentSentiment, CommentStatus } from "@/types";
import { useCommentReviewStore } from "@/stores/comment-review-store";
import { useCommentMeta } from "../hooks/useComments";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { countActiveFilters } from "../lib/filters";
import {
  COMMENT_VIEWS,
  INTENT_META,
  INTENT_ORDER,
  PLATFORM_META,
  PLATFORM_ORDER,
  SENTIMENT_META,
  SENTIMENT_ORDER,
  STATUS_META,
  UNASSIGNED,
} from "../constants";
import { FilterSelect } from "./FilterSelect";
import { CommentViewMenu } from "./CommentViewMenu";

const CONFIDENCE_RANGES = [
  { value: "90", label: "90% and above", min: 90, max: 100 },
  { value: "70", label: "70% – 89%", min: 70, max: 89 },
  { value: "50", label: "50% – 69%", min: 50, max: 69 },
  { value: "0", label: "Below 50%", min: 0, max: 49 },
];

// Horizontal filter bar for "All Comments": search, filter icon (views), platform, status, intent,
// sentiment, AI %, post/campaign, unassigned
export function CommentFilterBar() {
  const { view, filters, setFilter, clearFilters } = useCommentReviewStore();
  const { data: meta } = useCommentMeta();
  // Status dropdown only lists the statuses that can appear in the current view
  const viewStatuses = COMMENT_VIEWS.find((v) => v.id === view)?.statuses ?? [];

  // Search waits 300ms after typing stops before filtering
  const [search, setSearch] = useState(filters.search);
  const debouncedSearch = useDebouncedValue(search, 300);
  useEffect(() => setFilter("search", debouncedSearch), [debouncedSearch, setFilter]);

  const confidenceValue =
    CONFIDENCE_RANGES.find((r) => r.min === filters.confidenceMin && r.max === filters.confidenceMax)?.value ?? "";
  const postValue = filters.campaign ? `campaign:${filters.campaign}` : filters.postId ? `post:${filters.postId}` : "";
  const isUnassigned = filters.assignee === UNASSIGNED;

  const setConfidence = (value: string) => {
    const range = CONFIDENCE_RANGES.find((r) => r.value === value);
    setFilter("confidenceMin", range ? range.min : 0);
    setFilter("confidenceMax", range ? range.max : 100);
  };

  // value looks like "campaign:Eid Collection 2026" or "post:post_ig_eid"
  const setPost = (value: string) => {
    const [kind, ...rest] = value.split(":");
    const id = rest.join(":");
    setFilter("campaign", kind === "campaign" ? id : null);
    setFilter("postId", kind === "post" ? id : null);
  };

  const clearAll = () => {
    clearFilters();
    setSearch("");
  };

  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-theme-border-subtle bg-theme-panel flex-shrink-0">
      {/* Search */}
      <div className="relative w-56">
        <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-[15px] text-theme-text-dim pointer-events-none">
          search
        </span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search comment, name, @handle"
          className="w-full h-8 pl-7 pr-2 rounded-lg bg-theme-card text-[11.5px] text-theme-text-primary placeholder:text-theme-text-dim border border-theme-border-rim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
        />
      </div>

      {/* Filter icon: All comments / Needs Human / AI Handled / Deleted / Hidden */}
      <CommentViewMenu />

      <FilterSelect
        label="Platform"
        value={filters.platforms[0] ?? ""}
        options={PLATFORM_ORDER.map((p) => ({ value: p, label: PLATFORM_META[p].label }))}
        onChange={(v) => setFilter("platforms", v ? [v as CommentPlatform] : [])}
      />
      <FilterSelect
        label="Status"
        value={filters.statuses[0] ?? ""}
        options={viewStatuses.map((s) => ({ value: s, label: STATUS_META[s].label }))}
        onChange={(v) => setFilter("statuses", v ? [v as CommentStatus] : [])}
      />
      <FilterSelect
        label="Intent"
        value={filters.intents[0] ?? ""}
        options={INTENT_ORDER.map((i) => ({ value: i, label: INTENT_META[i].label }))}
        onChange={(v) => setFilter("intents", v ? [v as CommentIntent] : [])}
      />
      <FilterSelect
        label="Sentiment"
        value={filters.sentiments[0] ?? ""}
        options={SENTIMENT_ORDER.map((s) => ({ value: s, label: SENTIMENT_META[s].label }))}
        onChange={(v) => setFilter("sentiments", v ? [v as CommentSentiment] : [])}
      />
      <FilterSelect label="AI confidence" value={confidenceValue} options={CONFIDENCE_RANGES} onChange={setConfidence} />
      <FilterSelect
        label="Post / Campaign"
        value={postValue}
        options={[
          ...(meta?.campaigns ?? []).map((c) => ({ value: `campaign:${c}`, label: `Campaign · ${c}` })),
          ...(meta?.posts ?? []).map((p) => ({ value: `post:${p.id}`, label: `Post · ${p.caption.slice(0, 40)}…` })),
        ]}
        onChange={setPost}
      />

      {/* Unassigned on/off */}
      <button
        type="button"
        onClick={() => setFilter("assignee", isUnassigned ? null : UNASSIGNED)}
        className={`h-8 px-2.5 flex items-center gap-1 rounded-lg border text-[11.5px] cursor-pointer ${
          isUnassigned
            ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100 font-semibold"
            : "bg-theme-card text-theme-text-primary border-theme-border-rim hover:bg-theme-subtle"
        }`}
      >
        <span className="material-symbols-outlined text-[15px]">person_off</span>
        Unassigned
      </button>

      {countActiveFilters(filters) > 0 && (
        <button type="button" onClick={clearAll} className="h-8 px-2 text-[11.5px] text-rose-600 dark:text-rose-400 hover:underline cursor-pointer">
          Clear filters
        </button>
      )}
    </div>
  );
}
