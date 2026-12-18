"use client";

import { useState } from "react";
import type { CaptainDocument } from "@/types";
import { TimeAgo } from "@/features/tickets/components/TimeAgo";
import { useCaptainKnowledge } from "../hooks/useCaptain";

type Tab = "content" | "faqs" | "usage";

// Side panel when you click a document: crawled text, FAQs made from it, how often it was used
export function DocumentDetailsPanel({ doc, onClose }: { doc: CaptainDocument; onClose: () => void }) {
  const { faqs: allFaqs } = useCaptainKnowledge(doc.assistantId);
  const faqs = allFaqs.filter((f) => f.source.type === "document" && f.source.documentId === doc.id);
  const [tab, setTab] = useState<Tab>("content");
  const [raw, setRaw] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard?.writeText(doc.content).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "content", label: doc.sourceType === "pdf" ? "PDF details" : "Crawled content" },
    { id: "faqs", label: `Related FAQs (${faqs.length})` },
    { id: "usage", label: "Used in conversations" },
  ];

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30" onClick={onClose} />
      <aside className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md flex flex-col bg-theme-panel border-l border-theme-border-rim shadow-2xl" aria-label="Document details">
        <div className="flex items-start gap-2 p-4 border-b border-theme-border-subtle">
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-semibold text-theme-text-primary truncate">{doc.name || doc.url}</p>
            <p className="text-[11.5px] text-theme-text-muted truncate">{doc.url}</p>
          </div>
          <button type="button" onClick={onClose} title="Close" className="w-7 h-7 rounded-lg text-theme-text-muted hover:bg-theme-subtle cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-2 p-4 text-center">
          {[
            { label: "Source", value: doc.sourceType === "pdf" ? "PDF" : doc.sourceType === "text" ? "Text" : "Web page" },
            { label: "Generated FAQs", value: String(faqs.length) },
            { label: "Last updated", value: <TimeAgo date={doc.updatedAt} /> },
          ].map((stat) => (
            <div key={stat.label} className="p-2 rounded-lg bg-theme-cardalt border border-theme-border-subtle">
              <p className="text-[10.5px] text-theme-text-muted">{stat.label}</p>
              <p className="text-[12.5px] font-semibold text-theme-text-primary">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-4 border-b border-theme-border-subtle">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-2.5 py-2 text-[12px] border-b-2 -mb-px cursor-pointer ${tab === t.id ? "border-zinc-900 dark:border-zinc-100 font-semibold text-theme-text-primary" : "border-transparent text-theme-text-muted"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {tab === "content" &&
            (doc.content ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[11.5px] text-theme-text-muted">
                  {doc.content.length.toLocaleString()} characters extracted
                  <button type="button" onClick={() => setRaw(!raw)} className="ml-auto underline cursor-pointer">
                    {raw ? "View preview" : "View raw"}
                  </button>
                  <button type="button" onClick={copy} className="underline cursor-pointer">
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
                {raw ? (
                  <pre className="p-3 rounded-lg bg-theme-cardalt text-[11px] text-theme-text-secondary whitespace-pre-wrap font-mono">{doc.content}</pre>
                ) : (
                  <p className="text-[12.5px] text-theme-text-primary leading-relaxed">{doc.content}</p>
                )}
              </div>
            ) : (
              <p className="text-[12px] text-theme-text-dim">No crawled content is available for this document yet.</p>
            ))}

          {tab === "faqs" &&
            (faqs.length === 0 ? (
              <p className="text-[12px] text-theme-text-dim">No FAQs have been generated from this document yet.</p>
            ) : (
              <ul className="space-y-2">
                {faqs.map((faq) => (
                  <li key={faq.id} className="p-2.5 rounded-lg bg-theme-card border border-theme-border-rim">
                    <p className="text-[12px] font-semibold text-theme-text-primary">{faq.question}</p>
                    <p className="text-[11.5px] text-theme-text-secondary line-clamp-2">{faq.answer}</p>
                  </li>
                ))}
              </ul>
            ))}

          {tab === "usage" && (
            <p className="text-[12px] text-theme-text-secondary">
              {doc.usedInConversations === 0 ? "No conversations found for this document." : `Captain used this document in ${doc.usedInConversations} conversations.`}
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
