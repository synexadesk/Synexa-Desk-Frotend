"use client";

import { useState } from "react";
import type { Contact } from "@/types";
import { Button } from "@/components/ui/button";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";
import { useContactActions } from "../hooks/useContacts";

// Team notes about this contact (customers never see them)
export function ContactNotes({ contact }: { contact: Contact }) {
  const { addNote, deleteNote } = useContactActions();
  const [text, setText] = useState("");

  return (
    <section className="p-4 rounded-xl bg-theme-card border border-theme-border-rim space-y-2">
      <h2 className="text-[13.5px] font-semibold text-theme-text-primary">Notes</h2>
      <textarea
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add a note for your team..."
        aria-label="New note"
        className="w-full p-2.5 rounded-lg bg-theme-card border border-theme-border-rim text-[12.5px] text-theme-text-primary focus:outline-none resize-y"
      />
      <Button
        size="sm"
        icon="note_add"
        disabled={!text.trim()}
        onClick={() => {
          addNote(contact.id, text.trim());
          setText("");
        }}
      >
        Add note
      </Button>
      <ul className="space-y-2">
        {contact.notes.map((n) => (
          <li key={n.id} className="p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/20">
            <p className="text-[12.5px] text-theme-text-primary whitespace-pre-wrap">{n.text}</p>
            <p className="flex items-center gap-1 mt-1 text-[11px] text-theme-text-muted">
              {n.author} · <TimeAgo date={n.createdAt} />
              <button type="button" onClick={() => deleteNote(contact.id, n.id)} className="ml-auto text-rose-600 dark:text-rose-400 hover:underline cursor-pointer">
                Delete
              </button>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
