"use client";

import { useCannedResponses } from "@/features/settings/hooks/useCannedResponses";

// When the reply ends with "/something", show matching canned responses (from Settings).
// Picking one replaces "/something" with the full reply.
export function CannedResponseMenu({ draft, setDraft }: { draft: string; setDraft: (text: string) => void }) {
  const { cannedResponses } = useCannedResponses(); // from the backend
  const match = draft.match(/(^|\s)\/([\w-]*)$/);
  if (!match) return null;

  const query = match[2].toLowerCase();
  const results = cannedResponses.filter((r) => r.shortCode.includes(query)).slice(0, 6);
  if (results.length === 0) return null;

  const insert = (content: string) => setDraft(draft.slice(0, draft.length - match[2].length - 1) + content);

  return (
    <ul className="absolute left-2 right-2 bottom-full mb-1 z-50 max-h-56 overflow-y-auto p-1 bg-theme-card border border-theme-border-rim rounded-xl shadow-2xl" role="listbox" aria-label="Canned responses">
      {results.map((r) => (
        <li key={r.id}>
          <button
            type="button"
            role="option"
            aria-selected={false}
            onMouseDown={(e) => {
              e.preventDefault(); // keep focus in the reply box
              insert(r.content);
            }}
            className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-theme-subtle cursor-pointer"
          >
            <span className="font-mono text-[11.5px] font-semibold text-theme-text-primary">/{r.shortCode}</span>
            <span className="block text-[11px] text-theme-text-muted truncate">{r.content}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
