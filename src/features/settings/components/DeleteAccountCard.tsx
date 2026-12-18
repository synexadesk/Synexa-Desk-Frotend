"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// Danger zone: ask to delete the whole account. You must type its name to confirm.
// Demo: only marks it as requested (the backend would delete after a waiting period).
export function DeleteAccountCard({ accountName }: { accountName: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [requested, setRequested] = useState(false);

  return (
    <section className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 space-y-2">
      <h2 className="text-[13.5px] font-semibold text-rose-700 dark:text-rose-300">Delete account</h2>
      <p className="text-[11.5px] text-theme-text-muted">Deletes every ticket, contact, inbox and setting of {accountName}. This can&apos;t be undone.</p>
      {requested ? (
        <p className="text-[12px] text-rose-700 dark:text-rose-300">Deletion requested. The account will be deleted in 7 days unless you contact support.</p>
      ) : (
        <Button variant="danger-outline" icon="delete_forever" onClick={() => setIsOpen(true)}>
          Delete this account
        </Button>
      )}

      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={`Delete ${accountName}?`}
        description={`Type ${accountName} to confirm.`}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={typed !== accountName}
              onClick={() => {
                setRequested(true);
                setIsOpen(false);
              }}
            >
              Delete account
            </Button>
          </div>
        }
      >
        <Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={accountName} aria-label="Type the account name" className="h-8 w-full" />
      </Dialog>
    </section>
  );
}
