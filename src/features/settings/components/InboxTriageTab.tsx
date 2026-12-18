"use client";

import { useState } from "react";
import type { Inbox } from "@/types";
import { useInboxActions } from "../hooks/useInboxes";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";
import { RadioChoice } from "./RadioChoice";

const MODES = [
  { id: "off", title: "Off", text: "Every email is treated as a customer request." },
  { id: "label", title: "Label only", text: "Spam and non-support emails get a label and a note. The AI does not answer them." },
  { id: "close", title: "Label and close", text: "Same as label only, and the ticket is closed too." },
] as const;

// Email inbox → Triage: the AI sorts each NEW email as support, spam or not support related
export function InboxTriageTab({ inbox }: { inbox: Inbox }) {
  const updateInbox = useInboxActions().updateInbox;
  const [mode, setMode] = useState(inbox.triageMode);
  const [saved, setSaved] = useState(false);

  return (
    <SettingsCard
      title="Email triage"
      description="The AI reads every new email. When it is at least 80% sure that it is spam or not support related, the ticket gets the label spam or non-support-related. Doubtful emails stay normal."
    >
      <RadioChoice
        label="What should happen"
        options={MODES}
        value={mode}
        onChange={(next) => {
          setMode(next);
          setSaved(false);
        }}
      />
      <SaveRow
        saved={saved}
        onSave={async () => {
          const isSaved = await updateInbox(inbox.id, { triageMode: mode });
          if (isSaved) setSaved(true);
        }}
      />
    </SettingsCard>
  );
}
