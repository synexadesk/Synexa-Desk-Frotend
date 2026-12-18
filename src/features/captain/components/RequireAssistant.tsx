"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCaptainAssistants } from "../hooks/useCaptain";
import { CreateAssistantDialog } from "./CreateAssistantDialog";

// Shows the page only when an assistant exists, otherwise loading/error/empty state
export function RequireAssistant({ children }: { children: React.ReactNode }) {
  const { currentAssistant, isLoading, error } = useCaptainAssistants();
  const [isCreating, setIsCreating] = useState(false);

  if (isLoading) {
    return <p className="py-16 text-center text-[12.5px] text-theme-text-muted">Loading assistants...</p>;
  }

  if (error) {
    return (
      <p className="py-16 text-center text-[12.5px] text-rose-500">
        {error instanceof Error ? error.message : "Could not load assistants"}
      </p>
    );
  }

  if (currentAssistant) return <>{children}</>;

  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-6">
      <span className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
        <span className="material-symbols-outlined text-[30px]">smart_toy</span>
      </span>
      <h2 className="mt-3 text-[15px] font-semibold text-theme-text-primary">No assistants available</h2>
      <p className="mt-1 max-w-md text-[12.5px] text-theme-text-muted">
        Create an assistant to provide quick and accurate responses to your users. It can learn from your help articles and past conversations.
      </p>
      <Button icon="add" className="mt-4" onClick={() => setIsCreating(true)}>
        Create a new assistant
      </Button>
      <CreateAssistantDialog open={isCreating} onClose={() => setIsCreating(false)} />
    </div>
  );
}
