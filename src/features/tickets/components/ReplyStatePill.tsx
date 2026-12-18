import { REPLY_STATES } from "../constants";
import type { Ticket } from "@/types";

// "Needs reply" (red) / "Awaiting" (amber) / "Resolved" (teal) on a conversation card. White tickets and spam show nothing.
export function ReplyStatePill({ state }: { state: Ticket["replyState"] }) {
  if (!state || state === "ai_pending") return null;
  const info = REPLY_STATES[state];
  return (
    <span title={info.help} className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10.5px] font-medium ${info.box}`}>
      <span className="material-symbols-outlined text-[12px] leading-none">{info.icon}</span>
      {info.pillText}
    </span>
  );
}
