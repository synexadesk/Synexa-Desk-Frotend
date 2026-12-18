"use client";

import { useState } from "react";
import type { AiSettings } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { useAiSettings, useUpdateAiSettings } from "../../hooks/useRules";
import { TONE_OPTIONS } from "../../constants";

export function AiSettingsPanel({ canEdit }: { canEdit: boolean }) {
  const { data, isLoading, error, refetch } = useAiSettings();
  // Owned here so success/error state survives the form remount after saving.
  const save = useUpdateAiSettings();

  if (isLoading) return <Skeleton className="h-56 w-full rounded-xl" />;
  if (error) return <ErrorState error={error.message} onRetry={() => refetch()} />;
  if (!data) return null;

  // Remount the form when server data changes so the draft resets cleanly.
  return <SettingsForm key={JSON.stringify(data)} settings={data} canEdit={canEdit} save={save} />;
}

interface SettingsFormProps {
  settings: AiSettings;
  canEdit: boolean;
  save: ReturnType<typeof useUpdateAiSettings>;
}

function SettingsForm({ settings, canEdit, save }: SettingsFormProps) {
  const [draft, setDraft] = useState<AiSettings>(settings);
  const [topicInput, setTopicInput] = useState("");
  const isDirty = JSON.stringify(draft) !== JSON.stringify(settings);

  const addTopic = () => {
    const topic = topicInput.trim();
    if (!topic) return;
    if (!draft.blockedTopics.some((t) => t.toLowerCase() === topic.toLowerCase())) {
      setDraft((d) => ({ ...d, blockedTopics: [...d.blockedTopics, topic] }));
    }
    setTopicInput("");
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(draft);
      }}
      className="rounded-xl border border-theme-border-subtle bg-theme-card divide-y divide-theme-border-subtle"
    >
      <fieldset disabled={!canEdit} className="contents">
        {/* Confidence */}
        <div className="p-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="min-confidence" className="text-[12px] font-semibold text-theme-text-primary">
              Minimum confidence for the AI to act
            </label>
            <span className="font-mono text-[12px] font-semibold text-theme-text-primary">{draft.minConfidence}%</span>
          </div>
          <input
            id="min-confidence"
            type="range"
            min={0}
            max={100}
            step={5}
            value={draft.minConfidence}
            onChange={(e) => setDraft((d) => ({ ...d, minConfidence: Number(e.target.value) }))}
            className="w-full accent-zinc-900 dark:accent-zinc-100 disabled:opacity-60"
          />
          <p className="text-[10.5px] text-theme-text-muted">
            Below this, the AI stays silent and the comment goes to <strong>Needs Human</strong> regardless of rule thresholds.
          </p>
        </div>

        {/* Blocked topics */}
        <div className="p-3 space-y-1.5">
          <label htmlFor="blocked-topic" className="text-[12px] font-semibold text-theme-text-primary">
            Blocked topics
          </label>
          <p className="text-[10.5px] text-theme-text-muted">
            Comments mentioning these always bypass AI replies and are escalated to a human.
          </p>
          <div className="flex flex-wrap gap-1">
            {draft.blockedTopics.length === 0 && <span className="text-[11px] text-theme-text-dim">No blocked topics.</span>}
            {draft.blockedTopics.map((t) => (
              <span key={t} className="inline-flex items-center gap-0.5 pl-2 pr-0.5 py-[2px] rounded-md bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-700 dark:text-rose-300">
                {t}
                {canEdit && (
                  <button
                    type="button"
                    aria-label={`Remove ${t}`}
                    onClick={() => setDraft((d) => ({ ...d, blockedTopics: d.blockedTopics.filter((x) => x !== t) }))}
                    className="w-4 h-4 rounded flex items-center justify-center hover:bg-rose-500/20 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[11px]">close</span>
                  </button>
                )}
              </span>
            ))}
          </div>
          {canEdit && (
            <div className="flex gap-1.5 max-w-sm">
              <Input
                id="blocked-topic"
                value={topicInput}
                maxLength={80}
                placeholder="e.g. lawsuit"
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTopic();
                  }
                }}
                className="flex-1"
              />
              <Button size="sm" variant="secondary" icon="add" onClick={addTopic} disabled={!topicInput.trim()}>
                Add
              </Button>
            </div>
          )}
        </div>

        {/* Tone */}
        <div className="p-3 space-y-1.5">
          <span id="tone-label" className="block text-[12px] font-semibold text-theme-text-primary">
            Reply tone
          </span>
          <div role="radiogroup" aria-labelledby="tone-label" className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {TONE_OPTIONS.map((t) => {
              const active = draft.tone === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setDraft((d) => ({ ...d, tone: t.value }))}
                  className={`text-left p-2 rounded-lg border transition-colors cursor-pointer disabled:cursor-not-allowed ${
                    active ? "border-zinc-900 dark:border-zinc-100 bg-theme-subtle" : "border-theme-border-subtle hover:bg-theme-subtle"
                  }`}
                >
                  <span className="block text-[11.5px] font-semibold text-theme-text-primary">{t.label}</span>
                  <span className="block mt-0.5 text-[10.5px] text-theme-text-muted">“{t.sample}”</span>
                </button>
              );
            })}
          </div>
        </div>
      </fieldset>

      {canEdit && (
        <div className="p-3 flex items-center justify-end gap-2">
          {save.isError && (
            <span className="mr-auto text-[11px] text-rose-600 dark:text-rose-400" role="alert">
              {save.error.message}
            </span>
          )}
          {save.isSuccess && !isDirty && <span className="mr-auto text-[11px] text-emerald-600 dark:text-emerald-400">Saved</span>}
          <Button size="sm" variant="ghost" disabled={!isDirty || save.isPending} onClick={() => setDraft(settings)}>
            Discard
          </Button>
          <Button size="sm" type="submit" disabled={!isDirty || save.isPending}>
            {save.isPending ? "Saving…" : "Save settings"}
          </Button>
        </div>
      )}
    </form>
  );
}
