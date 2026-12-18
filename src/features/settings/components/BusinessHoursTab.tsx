"use client";

import { useState } from "react";
import type { BusinessDay, Inbox } from "@/types";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/common/FormField";
import { useInboxActions } from "../hooks/useInboxes";
import { TIMEZONES } from "../constants";
import { SettingsCard } from "./SettingsCard";
import { SaveRow } from "./SaveRow";

const timeInput = "h-8 px-2 rounded-lg bg-theme-card border border-theme-border-rim text-[12px] text-theme-text-primary";

// Inbox → Business hours: opening times per day + message shown when closed
export function BusinessHoursTab({ inbox }: { inbox: Inbox }) {
  const updateInbox = useInboxActions().updateInbox;
  const [hours, setHours] = useState(inbox.businessHours);
  const [saved, setSaved] = useState(false);

  const change = (changes: Partial<Inbox["businessHours"]>) => {
    setHours({ ...hours, ...changes });
    setSaved(false);
  };
  const changeDay = (day: string, changes: Partial<BusinessDay>) => change({ days: hours.days.map((d) => (d.day === day ? { ...d, ...changes } : d)) });

  const badDay = hours.days.find((d) => d.open && d.from >= d.to);

  const save = async () => {
    const isSaved = await updateInbox(inbox.id, { businessHours: hours }); // false = refused (the reason is shown)
    if (!isSaved) return;
    setSaved(true);
  };

  return (
    <SettingsCard title="Business hours" description="Let customers know when you are available.">
      <div className="flex items-center gap-3">
        <Switch checked={hours.enabled} onCheckedChange={(on) => change({ enabled: on })} label="Enable business hours" />
        <span className="text-[12.5px] text-theme-text-primary">Enable business hours for this inbox</span>
      </div>

      {hours.enabled && (
        <>
          <FormField label="Timezone">
            <Select value={hours.timezone} onChange={(e) => change({ timezone: e.target.value })} className="h-8 w-56">
              {TIMEZONES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </FormField>

          <ul className="rounded-lg border border-theme-border-rim divide-y divide-theme-border-subtle">
            {hours.days.map((d) => (
              <li key={d.day} className="flex items-center gap-3 px-3 py-2 text-[12.5px]">
                <label className="w-32 flex items-center gap-2 text-theme-text-primary cursor-pointer">
                  <input type="checkbox" checked={d.open} onChange={(e) => changeDay(d.day, { open: e.target.checked })} aria-label={`${d.day} open`} />
                  {d.day}
                </label>
                {d.open ? (
                  <span className="flex items-center gap-2">
                    <input type="time" value={d.from} onChange={(e) => changeDay(d.day, { from: e.target.value })} aria-label={`${d.day} from`} className={timeInput} />
                    <span className="text-theme-text-muted">to</span>
                    <input type="time" value={d.to} onChange={(e) => changeDay(d.day, { to: e.target.value })} aria-label={`${d.day} to`} className={timeInput} />
                  </span>
                ) : (
                  <span className="text-theme-text-muted">Closed</span>
                )}
              </li>
            ))}
          </ul>
          {badDay && <p className="text-[11.5px] text-rose-500">{badDay.day}: closing time must be after opening time.</p>}

          <FormField label="Message when closed">
            <textarea
              rows={2}
              value={hours.outOfOfficeMessage}
              onChange={(e) => change({ outOfOfficeMessage: e.target.value })}
              className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12px] text-theme-text-primary focus:outline-none resize-y"
            />
          </FormField>
        </>
      )}

      <SaveRow onSave={save} saved={saved} disabled={!!badDay} />
    </SettingsCard>
  );
}
