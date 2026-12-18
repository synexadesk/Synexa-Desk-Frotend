"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useModerationSettings } from "../../hooks/useModerationSettings";

const box = "p-4 rounded-xl bg-theme-card border border-theme-border-rim space-y-3";

// Shadow mode, automatic deletion and the topics the AI tags comments with
export function ModerationPanel({ canEdit }: { canEdit: boolean }) {
  const { shadowMode, autoDelete, deleteConfidence, topics, update } = useModerationSettings();
  const [topic, setTopic] = useState("");

  const addTopic = () => {
    const t = topic.trim();
    if (t && !topics.some((x) => x.toLowerCase() === t.toLowerCase())) update({ topics: [...topics, t] });
    setTopic("");
  };

  return (
    <div className="space-y-3">
      <div className={box}>
        <label className="flex items-start gap-3 cursor-pointer">
          <Switch checked={shadowMode} disabled={!canEdit} onCheckedChange={(on) => update({ shadowMode: on })} label="Shadow mode" />
          <span>
            <span className="block text-[12.5px] font-semibold text-theme-text-primary">Shadow mode</span>
            <span className="block text-[11.5px] text-theme-text-muted">
              The AI only proposes a decision; nothing is replied, hidden or deleted on Facebook or Instagram. Confirm or correct its decisions in All Comments to measure how accurate it is before letting it act.
            </span>
          </span>
        </label>
      </div>

      <div className={box}>
        <label className="flex items-start gap-3 cursor-pointer">
          <Switch checked={autoDelete} disabled={!canEdit || shadowMode} onCheckedChange={(on) => update({ autoDelete: on })} label="Delete harmful comments automatically" />
          <span>
            <span className="block text-[12.5px] font-semibold text-theme-text-primary">Delete harmful comments automatically</span>
            <span className="block text-[11.5px] text-theme-text-muted">
              {shadowMode ? "Turn off shadow mode first." : "Comments the AI marks Remove are deleted when it is at least this sure. Less sure ones stay for review."}
            </span>
          </span>
        </label>
        {autoDelete && !shadowMode && (
          <div className="space-y-1">
            <label htmlFor="delete-confidence" className="flex justify-between text-[12px] text-theme-text-primary">
              Delete only at or above <b className="tabular-nums">{deleteConfidence}% confidence</b>
            </label>
            <input id="delete-confidence" type="range" min={70} max={100} value={deleteConfidence} disabled={!canEdit} onChange={(e) => update({ deleteConfidence: Number(e.target.value) })} className="w-full accent-rose-600" />
            <p className="text-[11px] text-rose-600 dark:text-rose-400">Deleted comments can&apos;t be recovered on Facebook or Instagram.</p>
          </div>
        )}
      </div>

      <div className={box}>
        <p className="text-[12.5px] font-semibold text-theme-text-primary">Topics</p>
        <p className="text-[11.5px] text-theme-text-muted">The AI tags every comment with one of these. Anything else is &quot;Other&quot;. Analytics groups comments by topic.</p>
        <div className="flex flex-wrap gap-1.5">
          {topics.map((t) => (
            <span key={t} className="flex items-center gap-1 h-6 px-2 rounded-full bg-theme-subtle text-[11.5px] text-theme-text-primary">
              {t}
              {canEdit && (
                <button type="button" onClick={() => update({ topics: topics.filter((x) => x !== t) })} aria-label={`Remove ${t}`} className="text-theme-text-muted hover:text-rose-500 cursor-pointer">
                  ×
                </button>
              )}
            </span>
          ))}
          <span className="h-6 px-2 rounded-full border border-dashed border-theme-border-rim text-[11.5px] text-theme-text-muted flex items-center">Other</span>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <Input value={topic} onChange={(e) => setTopic(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addTopic()} placeholder="Add a topic, e.g. Discount codes" className="h-8 w-64" />
            <Button size="sm" variant="secondary" icon="add" onClick={addTopic} disabled={!topic.trim()}>
              Add
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
