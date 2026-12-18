"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { AddressFields, EMPTY_ADDRESS, isAddressComplete } from "./AddressFields";

// The macro "edit last order's address" needs the new address: asked when the macro is run
export function MacroAddressDialog({ macroName, onRun, onClose }: { macroName: string; onRun: (address: object) => void; onClose: () => void }) {
  const [form, setForm] = useState(EMPTY_ADDRESS);

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Run "${macroName}"`}
      description="Type the new shipping address of the customer's last order."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button
            disabled={!isAddressComplete(form)}
            onClick={() => {
              onRun(form);
              onClose();
            }}
          >
            Run macro
          </Button>
        </>
      }
    >
      <AddressFields form={form} onChange={setForm} />
    </Dialog>
  );
}
