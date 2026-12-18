"use client";

import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { SettingsCard } from "@/features/settings/components/SettingsCard";
import { playTone } from "@/lib/sound";
import { NOTIFICATION_EVENTS, useNotificationSettings, useProfile, useProfileActions } from "../hooks/useProfile";

// Audio alerts (your account) + which events send you an email or a My Inbox notification (this store)
export function NotificationsTab() {
  const { audio } = useProfile().profile;
  const notifications = useNotificationSettings();
  const { updateProfile, saveNotificationSettings } = useProfileActions();
  const update = (changes: { audio: typeof audio }) => updateProfile(changes);

  const toggle = (eventId: string, kind: "email" | "push") => {
    if (!notifications) return;
    saveNotificationSettings({ ...notifications, [eventId]: { ...notifications[eventId], [kind]: !notifications[eventId][kind] } });
  };

  return (
    <div className="space-y-4">
      <SettingsCard title="Audio alerts" description="Play a sound in OmniDesk when something new comes in.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormField label="Sound">
            <div className="flex gap-2">
              <Select value={audio.tone} onChange={(e) => update({ audio: { ...audio, tone: e.target.value as typeof audio.tone } })} className="h-8 flex-1">
                <option value="ding">Ding</option>
                <option value="bell">Bell</option>
                <option value="none">No sound</option>
              </Select>
              <Button variant="secondary" size="sm" icon="volume_up" className="h-8" disabled={audio.tone === "none"} onClick={() => playTone(audio.tone)}>
                Play
              </Button>
            </div>
          </FormField>
          <FormField label="Play it for">
            <Select value={audio.events} onChange={(e) => update({ audio: { ...audio, events: e.target.value as typeof audio.events } })} className="h-8 w-full">
              <option value="assigned">Only tickets assigned to me</option>
              <option value="all">Every new message</option>
            </Select>
          </FormField>
        </div>
        <label className="flex items-center gap-2 cursor-pointer text-[12.5px] text-theme-text-primary">
          <input type="checkbox" checked={audio.onlyWhenTabHidden} onChange={(e) => update({ audio: { ...audio, onlyWhenTabHidden: e.target.checked } })} className="accent-emerald-600" />
          Only when OmniDesk is not the open tab
        </label>
      </SettingsCard>

      <SettingsCard title="Email and push notifications" description="Choose what you get notified about in this store. Push = in My Inbox.">
        <table className="w-full text-[12.5px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wider text-theme-text-dim">
              <th className="py-1.5 font-semibold">Notify me when</th>
              <th className="py-1.5 font-semibold text-center w-20">Email</th>
              <th className="py-1.5 font-semibold text-center w-20">Push</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-theme-border-subtle">
            {NOTIFICATION_EVENTS.map((ev) => (
              <tr key={ev.id}>
                <td className="py-2 text-theme-text-primary">{ev.label}</td>
                {(["email", "push"] as const).map((kind) => (
                  <td key={kind} className="py-2 text-center">
                    <input type="checkbox" checked={notifications?.[ev.id][kind] ?? false} disabled={!notifications} onChange={() => toggle(ev.id, kind)} aria-label={`${kind} when ${ev.label}`} className="accent-emerald-600" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </SettingsCard>
    </div>
  );
}
