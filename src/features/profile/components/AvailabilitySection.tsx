"use client";

import { Switch } from "@/components/ui/switch";
import { useMe } from "../hooks/useProfile";
import { STATUS_DOT } from "./UserAvatar";

const STATUSES = ["online", "busy", "offline"] as const;

// Top of the profile menu: Online / Busy / Offline + "Accept new conversations"
export function AvailabilitySection() {
  const { me, updateMyStatus } = useMe();
  if (!me) return null;
  const accepting = me.acceptsNewConversations !== false;

  return (
    <div className="p-2 space-y-2 border-b border-theme-border-subtle">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">Availability</p>
        {!accepting && <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-semibold">Work paused</span>}
      </div>
      <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label="Availability">
        {STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            role="radio"
            aria-checked={me.availability === status}
            onClick={() => updateMyStatus({ availability: status })}
            className={`flex items-center justify-center gap-1.5 h-7 rounded-lg text-[11.5px] capitalize cursor-pointer ${
              me.availability === status ? "bg-theme-selected font-semibold text-theme-text-primary" : "text-theme-text-muted hover:bg-theme-subtle"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${STATUS_DOT[status]}`} />
            {status}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <Switch checked={accepting} onCheckedChange={(on) => updateMyStatus({ acceptsNewConversations: on })} label="Accept new conversations" />
        <span className="text-[12px] text-theme-text-primary">Accept new conversations</span>
      </label>
      <p className="text-[10.5px] text-theme-text-muted">When off, auto-assignment skips you. You can still reply to your tickets.</p>
    </div>
  );
}
