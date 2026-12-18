"use client";

import { useState } from "react";
import type { Assistant } from "@/types";
import { useCaptainActions, useCaptainAssistants } from "../hooks/useCaptain";
import { SCHEDULE_OPTIONS } from "../constants";
import { SettingsSection } from "./SettingsSection";
import { RadioCard } from "./RadioCard";
import { SaveBar } from "./SaveBar";

// Settings → Schedule: when Captain replies
export function ScheduleForm() {
  const { currentAssistant: assistant } = useCaptainAssistants();
  if (!assistant) return null;
  return <Form key={assistant.id} assistant={assistant} />;
}

function Form({ assistant }: { assistant: Assistant }) {
  const { updateAssistant } = useCaptainActions();
  const [schedule, setSchedule] = useState(assistant.schedule);
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-6">
      <SettingsSection title="Schedule" description="Choose when Captain replies. Outside this window, conversations are handed to your team.">
        <div className="space-y-2" role="radiogroup" aria-label="Schedule">
          {SCHEDULE_OPTIONS.map((option) => (
            <RadioCard
              key={option.id}
              label={option.label}
              description={option.description}
              selected={schedule === option.id}
              onSelect={() => {
                setSchedule(option.id);
                setSaved(false);
              }}
            />
          ))}
        </div>
        <p className="text-[11.5px] text-theme-text-muted">Inboxes without business hours configured are always covered.</p>
      </SettingsSection>

      <SaveBar
        onSave={async () => {
          if (await updateAssistant(assistant.id, { schedule })) setSaved(true);
        }}
        saved={saved}
      />
    </div>
  );
}
