"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useMe } from "../hooks/useProfile";

// "Contact support": write to the OmniDesk team (pretend — needs the backend to really send)
export function SupportDialog({ onClose }: { onClose: () => void }) {
  const { me } = useMe();
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <Dialog
      open
      onClose={onClose}
      title="Contact support"
      description="Tell us what you need help with. Our team replies by email."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            {sent ? "Close" : "Cancel"}
          </Button>
          {!sent && (
            <Button icon="send" disabled={!message.trim()} onClick={() => setSent(true)}>
              Send
            </Button>
          )}
        </div>
      }
    >
      {sent ? (
        <div className="text-center py-6">
          <span className="material-symbols-outlined text-[36px] text-emerald-500">mark_email_read</span>
          <p className="mt-2 text-[13px] font-semibold text-theme-text-primary">Message sent</p>
          <p className="text-[12px] text-theme-text-muted">We&apos;ll reply to {me?.email} soon.</p>
        </div>
      ) : (
        <textarea
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe the problem or question…"
          aria-label="Message to support"
          className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary focus:outline-none resize-y"
        />
      )}
    </Dialog>
  );
}
