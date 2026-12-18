"use client";

import { useState } from "react";
import type { Assistant } from "@/types";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAgents } from "@/features/settings/hooks/useAgents";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";
import { INACTIVITY_MODES } from "../constants";
import { SettingsSection } from "./SettingsSection";
import { RadioCard } from "./RadioCard";
import { SaveBar } from "./SaveBar";

const DURATIONS = [15, 30, 60, 120, 240, 480, 1440]; // minutes
const durationLabel = (m: number) => (m < 60 ? `${m} min` : `${m / 60} h`);

const textareaClass =
  "w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12px] text-theme-text-primary focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 resize-y";

// Settings → System: review replies before sending, what happens when customers stop replying,
// handoff message and the email signature
export function SystemSettingsForm() {
  const { currentAssistant: assistant } = useCaptainAssistants();
  if (!assistant) return null;
  return <Form key={assistant.id} assistant={assistant} />;
}

function Form({ assistant }: { assistant: Assistant }) {
  const { updateAssistant } = useCaptainActions();
  const [handoffMessage, setHandoffMessage] = useState(assistant.handoffMessage);
  const [resolutionMessage, setResolutionMessage] = useState(assistant.resolutionMessage);
  const [inactivity, setInactivity] = useState(assistant.inactivity);
  const [review, setReview] = useState(assistant.review);
  const [emailSignature, setEmailSignature] = useState(assistant.emailSignature);
  const [saved, setSaved] = useState(false);
  const { agents } = useAgents();

  const changeReview = (changes: Partial<Assistant["review"]>) => {
    setReview({ ...review, ...changes });
    setSaved(false);
  };

  const changeInactivity = (changes: Partial<Assistant["inactivity"]>) => {
    setInactivity({ ...inactivity, ...changes });
    setSaved(false);
  };

  const save = async () => {
    if (await updateAssistant(assistant.id, { handoffMessage, resolutionMessage, inactivity, review, emailSignature })) {
      setSaved(true);
    }
  };

  return (
    <div className="space-y-6">
      <SettingsSection title="Review replies before sending" description="Captain's replies are not sent to customers; each waits as a draft until the reviewer sends, edits or discards it.">
        <div className="flex items-start gap-3">
          <Switch checked={review.enabled} onCheckedChange={(on) => changeReview({ enabled: on })} label="Review replies before sending" />
          <div>
            <p className="text-[12.5px] font-medium text-theme-text-primary">Review replies before sending</p>
            <p className="text-[11.5px] text-theme-text-muted">Drafts get the ai-review label and the reviewer gets a notification in My Inbox.</p>
          </div>
        </div>
        {review.enabled && (
          <label className="flex items-center gap-2 text-[12px] text-theme-text-primary">
            Reviewer
            <Select value={review.reviewerId} onChange={(e) => changeReview({ reviewerId: e.target.value })} className="h-8" aria-label="Reviewer">
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
              <option value="anyone">Anyone on the team</option>
            </Select>
          </label>
        )}
      </SettingsSection>

      <SettingsSection title="Handoff message" description="Sent to the customer when Captain transfers the conversation to a human.">
        <textarea rows={2} value={handoffMessage} onChange={(e) => { setHandoffMessage(e.target.value); setSaved(false); }} placeholder="Enter handoff message" className={textareaClass} aria-label="Handoff message" />
      </SettingsSection>

      <SettingsSection title="When customers stop replying" description="Choose how Captain handles the conversation.">
        <div className="space-y-2" role="radiogroup" aria-label="Action when the customer stops replying">
          {INACTIVITY_MODES.map((mode) => (
            <RadioCard key={mode.id} label={mode.label} description={mode.description} selected={inactivity.mode === mode.id} onSelect={() => changeInactivity({ mode: mode.id })} />
          ))}
        </div>

        {inactivity.mode === "disabled" ? (
          <p className="text-[11.5px] text-theme-text-muted">The conversation remains pending until the customer replies.</p>
        ) : (
          <div className="space-y-3 p-3 rounded-xl bg-theme-cardalt border border-theme-border-subtle">
            <label className="flex items-center gap-2 text-[12px] text-theme-text-primary">
              {inactivity.mode === "review" ? "Review after" : "Resolve after"}
              <Select value={inactivity.minutes} onChange={(e) => changeInactivity({ minutes: Number(e.target.value) })} className="h-8" aria-label="Time before action">
                {DURATIONS.map((m) => (
                  <option key={m} value={m}>
                    {durationLabel(m)}
                  </option>
                ))}
              </Select>
            </label>

            {inactivity.mode === "always" && (
              <p className="text-[11.5px] text-amber-600 dark:text-amber-400">
                ⚠ Captain will resolve every conversation after the selected time without reviewing it. Some conversations that still need help may be closed.
              </p>
            )}

            <div className="flex items-start gap-3">
              <Switch checked={inactivity.sendResolutionMessage} onCheckedChange={(on) => changeInactivity({ sendResolutionMessage: on })} label="Send a message when resolving" />
              <div>
                <p className="text-[12.5px] font-medium text-theme-text-primary">Send a message when resolving</p>
                <p className="text-[11.5px] text-theme-text-muted">Captain sends this closing message before it resolves the conversation.</p>
              </div>
            </div>
            {inactivity.sendResolutionMessage && (
              <textarea rows={2} value={resolutionMessage} onChange={(e) => { setResolutionMessage(e.target.value); setSaved(false); }} placeholder="Enter resolution message" className={textareaClass} aria-label="Resolution message" />
            )}
          </div>
        )}
      </SettingsSection>

      <SettingsSection title="Email signature (HTML)" description="Added to every email Captain sends from an email inbox.">
        <textarea rows={3} value={emailSignature} onChange={(e) => { setEmailSignature(e.target.value); setSaved(false); }} placeholder="<p>Your name · Your store</p>" className={`${textareaClass} font-mono`} aria-label="Email signature" />
      </SettingsSection>

      <SaveBar onSave={save} saved={saved} />
    </div>
  );
}
