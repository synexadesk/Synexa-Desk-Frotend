import { create } from "zustand";
import type { CommentFilters } from "@/types";
import { CommentView, DEFAULT_FILTERS } from "@/features/comment-review/constants";

// UI state for the Comments pages: view (filter icon), filter bar values, and which comment is open
interface CommentReviewState {
  view: CommentView;
  filters: CommentFilters;
  selectedCommentId: string | null;

  setView: (view: CommentView) => void;
  setFilter: <K extends keyof CommentFilters>(key: K, value: CommentFilters[K]) => void;
  clearFilters: () => void;
  selectComment: (id: string | null) => void;
}

export const useCommentReviewStore = create<CommentReviewState>((set) => ({
  view: "all",
  filters: DEFAULT_FILTERS,
  selectedCommentId: null,

  // New view → reset the Status dropdown (its options depend on the view) and close the side panel
  setView: (view) => set((s) => ({ view, filters: { ...s.filters, statuses: [] }, selectedCommentId: null })),
  setFilter: (key, value) => set((s) => ({ filters: { ...s.filters, [key]: value } })),
  clearFilters: () => set({ filters: DEFAULT_FILTERS }),
  selectComment: (selectedCommentId) => set({ selectedCommentId }),
}));
