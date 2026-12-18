"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useContactActions } from "../hooks/useContacts";
import { parseContactsCsv } from "../csv";

// "Import CSV": pick a file with name, email, phone, company, city, country columns
export function ImportContactsButton() {
  const { importContacts } = useContactActions();
  const fileInput = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<{ text: string; isError: boolean } | null>(null);

  const readFile = async (file?: File) => {
    if (!file) return;
    const { rows, invalid, error } = parseContactsCsv(await file.text());
    if (error) return setResult({ text: error, isError: true });
    try {
      const record = await importContacts(file.name, rows); // the backend skips existing emails / phones
      setResult({ text: `Imported ${record.imported} · ${record.skipped} already existed · ${invalid + record.invalid} invalid`, isError: false });
    } catch (error) {
      setResult({ text: error instanceof Error ? error.message : "Could not import", isError: true });
    }
    if (fileInput.current) fileInput.current.value = "";
  };

  return (
    <span className="flex items-center gap-2">
      {result && <span className={`text-[11.5px] ${result.isError ? "text-rose-500" : "text-emerald-600 dark:text-emerald-400"}`}>{result.text}</span>}
      <Button variant="secondary" icon="upload" onClick={() => fileInput.current?.click()}>
        Import CSV
      </Button>
      <input ref={fileInput} type="file" accept=".csv,text/csv" hidden aria-label="Contacts CSV file" onChange={(e) => readFile(e.target.files?.[0])} />
    </span>
  );
}
