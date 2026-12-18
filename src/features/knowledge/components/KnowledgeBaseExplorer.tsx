"use client";

import React, { useState } from "react";
import { useKnowledgeBase, type KnowledgeSearchHit } from "../hooks/useKnowledge";

const SOURCE_CATEGORIES = ["All", "faq", "url", "pdf", "text"] as const;
const SOURCE_LABEL: Record<string, string> = {
  All: "All",
  faq: "FAQs",
  url: "Web pages",
  pdf: "PDFs",
  text: "Text",
};

export function KnowledgeBaseExplorer() {
  const { items, isLoading, error, searchKnowledge, isSearching } = useKnowledgeBase();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedId, setSelectedId] = useState<string>("");
  const [testQuery, setTestQuery] = useState("");
  const [hits, setHits] = useState<KnowledgeSearchHit[] | null>(null);

  const filtered = items.filter((item) => {
    if (search) {
      const q = search.toLowerCase();
      const match = item.title.toLowerCase().includes(q) || item.summary.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (selectedCategory !== "All" && item.sourceType !== selectedCategory) return false;
    return true;
  });

  const selectedArticle = filtered.find((a) => a.id === selectedId) ?? filtered[0] ?? items[0];

  const handleTestQuery = async () => {
    if (!testQuery.trim()) return;
    try {
      const results = await searchKnowledge(testQuery.trim());
      setHits(results);
    } catch {
      setHits([]);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-theme-canvas select-none">
      {/* Articles List */}
      <div className="w-[420px] flex-shrink-0 bg-theme-panel border-r border-theme-border-subtle flex flex-col">
        <div className="p-3 space-y-2 border-b border-theme-border-subtle">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-500 text-[20px]">menu_book</span>
              <h2 className="text-[15px] font-bold text-theme-text-primary">Knowledge Base</h2>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-theme-card text-theme-text-muted text-[11px] font-mono border border-theme-border-subtle">
              {items.length} Items
            </span>
          </div>

          <div className="relative">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-theme-text-dim">
              search
            </span>
            <input
              type="text"
              placeholder="Search knowledge documents & FAQs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-8 pl-8 pr-3 rounded-lg bg-theme-card text-[12px] text-theme-text-primary border border-theme-border-rim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
            />
          </div>

          {/* Source Type Pills */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {SOURCE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold shadow-xs"
                    : "bg-theme-subtle text-theme-text-muted hover:bg-theme-subtle-hover hover:text-theme-text-primary border border-theme-border-rim"
                }`}
              >
                {SOURCE_LABEL[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* List Feed */}
        <div className="flex-1 overflow-y-auto divide-y divide-theme-border-subtle">
          {isLoading ? (
            <p className="p-6 text-center text-[12px] text-theme-text-muted">Loading knowledge base...</p>
          ) : error ? (
            <p className="p-6 text-center text-[12px] text-rose-500">
              {error instanceof Error ? error.message : "Failed to load knowledge"}
            </p>
          ) : filtered.length === 0 ? (
            <p className="p-6 text-center text-[12px] text-theme-text-muted">No knowledge items match your filter.</p>
          ) : (
            filtered.map((art) => {
              const isSelected = selectedArticle?.id === art.id;
              return (
                <div
                  key={art.id}
                  onClick={() => setSelectedId(art.id)}
                  className={`p-3 cursor-pointer transition-all ${
                    isSelected
                      ? "bg-theme-selected border-l-2 border-l-zinc-900 dark:border-l-zinc-100 shadow-sm"
                      : "bg-theme-panel hover:bg-theme-card"
                  }`}
                >
                  <div className="flex items-start justify-between gap-1 mb-1">
                    <span className="text-[13px] font-semibold text-theme-text-primary line-clamp-1">{art.title}</span>
                    <span className="px-1.5 py-0.2 rounded bg-theme-card border border-theme-border-rim text-theme-text-muted text-[10px] font-mono flex-shrink-0">
                      {SOURCE_LABEL[art.sourceType]}
                    </span>
                  </div>
                  <p className="text-[12px] text-theme-text-muted line-clamp-2 leading-relaxed mb-1">{art.summary}</p>
                  <div className="flex items-center justify-between text-[10px] text-theme-text-dim font-mono">
                    <span>Updated {new Date(art.updatedAt).toLocaleDateString()}</span>
                    <span>{art.usedInTickets} uses</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Article Detail & Search Tester */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-theme-canvas">
        {selectedArticle ? (
          <div className="bg-theme-card border border-theme-border-rim rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-theme-border-subtle pb-3">
              <div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold">
                  {SOURCE_LABEL[selectedArticle.sourceType]}
                </span>
                <h1 className="text-[20px] font-bold text-theme-text-primary mt-2">{selectedArticle.title}</h1>
              </div>
              <div className="text-right text-[11px] text-theme-text-dim font-mono">
                <div>Updated: {new Date(selectedArticle.updatedAt).toLocaleDateString()}</div>
                <div>{selectedArticle.usedInTickets} ticket citations</div>
              </div>
            </div>

            <div className="text-[13px] text-theme-text-secondary leading-relaxed whitespace-pre-wrap">
              {selectedArticle.content || "No text extracted yet."}
            </div>
          </div>
        ) : (
          <div className="bg-theme-card border border-theme-border-rim rounded-xl p-8 text-center text-[12.5px] text-theme-text-muted">
            Add approved FAQs or documents under Captain to populate your store knowledge base.
          </div>
        )}

        {/* Live Knowledge Search Tester */}
        <div className="bg-theme-card border border-theme-border-rim rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="text-[14px] font-bold text-theme-text-primary flex items-center gap-1.5">
            <span className="material-symbols-outlined text-emerald-500 text-[18px]">auto_awesome</span>
            Knowledge Search Tester
          </h3>
          <p className="text-[12px] text-theme-text-muted">
            Query your synced store knowledge index (approved FAQs and indexed documents).
          </p>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ask a customer question (e.g., 'What is the return policy?')..."
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleTestQuery()}
              className="flex-1 h-9 px-3 rounded-lg bg-theme-cardalt text-[12px] text-theme-text-primary border border-theme-border-rim focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
            />
            <button
              onClick={handleTestQuery}
              disabled={isSearching || !testQuery.trim()}
              className="px-4 h-9 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-[12px] font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {isSearching ? "Searching..." : "Test Query"}
            </button>
          </div>

          {hits && (
            <div className="space-y-2">
              {hits.length === 0 ? (
                <p className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-rim text-[12px] text-theme-text-muted">
                  No matching knowledge sources found.
                </p>
              ) : (
                hits.map((hit, idx) => (
                  <div key={`${hit.source_id}-${idx}`} className="p-3 rounded-lg bg-theme-cardalt border border-theme-border-rim text-[12px] space-y-1">
                    <div className="flex items-center justify-between font-semibold text-theme-text-primary">
                      <span>{hit.title || hit.source_id}</span>
                      <span className="text-[10.5px] font-mono text-theme-text-muted">score {hit.score.toFixed(2)}</span>
                    </div>
                    <p className="text-theme-text-secondary line-clamp-3">{hit.content}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
