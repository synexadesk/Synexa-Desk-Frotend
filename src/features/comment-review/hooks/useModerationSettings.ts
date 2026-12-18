import { create } from "zustand";

// Comments → Rules: how far the AI may act on Facebook / Instagram comments (kept in the browser for now)
interface ModerationSettings {
  shadowMode: boolean; // AI only proposes; nothing is changed on Facebook or Instagram
  autoDelete: boolean; // delete comments the AI marks "Remove"…
  deleteConfidence: number; // …only at or above this confidence (%)
  topics: string[]; // topics the AI tags comments with (anything else is "Other")
  update: (changes: Partial<Omit<ModerationSettings, "update">>) => void;
}

export const useModerationSettings = create<ModerationSettings>((set) => ({
  shadowMode: true,
  autoDelete: false,
  deleteConfidence: 95,
  topics: ["Delivery", "Sizing", "Price", "Product quality", "Returns", "Spam"],
  update: (changes) => set(changes),
}));
