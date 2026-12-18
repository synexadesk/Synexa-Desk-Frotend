"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { useSettingsStore } from "@/features/settings/hooks/useSettingsStore";

// Settings → Account settings shows the current store's name
const showStoreInSettings = (name: string) => useSettingsStore.setState((s) => ({ account: { ...s.account, name } }));

// Store row at the bottom of the sidebar. Click to switch store or add a new one (like Chatwoot's account switcher).
export function StoreSwitcher({ isExpanded }: { isExpanded: boolean }) {
  const { stores, currentStoreId, switchStore } = useWorkspaceStore();
  const [isOpen, setIsOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const current = stores.find((s) => s.id === currentStoreId);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title={!isExpanded ? current?.name : "Switch store"}
        aria-label="Switch store"
        className={`flex items-center rounded-lg hover:bg-theme-subtle transition-colors cursor-pointer ${isExpanded ? "w-full px-2 py-1 justify-between" : "w-9 h-9 mx-auto justify-center"}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-[17px] text-emerald-500 flex-shrink-0">store</span>
          {isExpanded && <span className="text-[11.5px] text-theme-text-primary font-medium truncate">{current?.name}</span>}
        </span>
        {isExpanded && current?.plan === "Shopify Plus" && (
          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-mono text-[8.5px] font-bold">Shopify+</span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute left-full bottom-0 ml-2 z-50 w-64 p-1 bg-theme-card border border-theme-border-rim rounded-xl shadow-2xl">
            <p className="px-2 pt-1.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-theme-text-dim font-mono">Switch store</p>
            {stores.map((store) => (
              <button
                key={store.id}
                type="button"
                onClick={() => {
                  switchStore(store.id);
                  showStoreInSettings(store.name);
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left hover:bg-theme-subtle cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px] text-emerald-500">store</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[12.5px] font-medium text-theme-text-primary truncate">{store.name}</span>
                  <span className="block text-[10.5px] text-theme-text-muted truncate">{store.domain}</span>
                </span>
                {store.id === currentStoreId && <span className="material-symbols-outlined text-[16px] text-emerald-500">check</span>}
              </button>
            ))}
            <div className="border-t border-theme-border-subtle mt-1 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setIsAdding(true);
                }}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12.5px] font-medium text-theme-text-primary hover:bg-theme-subtle cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                Add new store
              </button>
            </div>
          </div>
        </>
      )}

      {isAdding && <AddStoreDialog onClose={() => setIsAdding(false)} />}
    </div>
  );
}

export function AddStoreDialog({ onClose }: { onClose: () => void }) {
  const addStore = useWorkspaceStore((s) => s.addStore);
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const errors = { name: !name.trim() ? "Store name is required" : "", domain: !/^[\w-]+\.myshopify\.com$/.test(domain.trim()) ? "Use your .myshopify.com address" : "" };

  const save = () => {
    if (errors.name || errors.domain) return setShowErrors(true);
    addStore(name.trim(), domain.trim());
    showStoreInSettings(name.trim());
    onClose();
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="Add new store"
      description="Connect another Shopify store. Each store has its own tickets, inboxes and settings."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Add store</Button>
        </div>
      }
    >
      <div className="space-y-3">
        <FormField label="Store name" error={showErrors ? errors.name : ""}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. ABC Kids" className="h-8 w-full" />
        </FormField>
        <FormField label="Shopify address" error={showErrors ? errors.domain : ""}>
          <Input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="abc-kids.myshopify.com" className="h-8 w-full font-mono" />
        </FormField>
      </div>
    </Dialog>
  );
}
