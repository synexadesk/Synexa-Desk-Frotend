"use client";

import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { RuleOption } from "../hooks/useRuleOptions";
import { OPERATORS } from "../hooks/useRuleOptions";

interface Row {
  attribute?: string; // conditions use "attribute"
  type?: string; // actions use "type"
  operator?: string;
  value: string;
}

interface RuleRowsProps<T extends Row> {
  kind: "condition" | "action";
  rows: T[];
  options: RuleOption[];
  onChange: (rows: T[]) => void;
  newRow: () => T;
}

// List of editable rows: conditions ("Status · Equal to · open") or actions ("Add label · billing")
export function RuleRows<T extends Row>({ kind, rows, options, onChange, newRow }: RuleRowsProps<T>) {
  const field = kind === "condition" ? "attribute" : "type";

  const update = (i: number, changes: Partial<T>) => onChange(rows.map((r, idx) => (idx === i ? { ...r, ...changes } : r)));

  return (
    <div className="space-y-2">
      {rows.map((row, i) => {
        const option = options.find((o) => o.id === row[field]);
        return (
          <div key={i} className="flex items-center gap-2">
            <Select
              value={row[field] ?? ""}
              onChange={(e) => update(i, { [field]: e.target.value, value: "" } as Partial<T>)}
              className="h-8 w-44"
              aria-label={kind === "condition" ? "Condition" : "Action"}
            >
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </Select>

            {kind === "condition" && (
              <Select value={row.operator ?? "equal_to"} onChange={(e) => update(i, { operator: e.target.value } as Partial<T>)} className="h-8" aria-label="Operator">
                {OPERATORS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </Select>
            )}

            {option?.noValue ? (
              <span className="flex-1" />
            ) : option?.options ? (
              <Select value={row.value} onChange={(e) => update(i, { value: e.target.value } as Partial<T>)} className="h-8 flex-1" aria-label="Value">
                <option value="">Choose…</option>
                {option.options.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </Select>
            ) : (
              <Input value={row.value} onChange={(e) => update(i, { value: e.target.value } as Partial<T>)} placeholder="Value" className="h-8 flex-1" aria-label="Value" />
            )}

            <Button size="icon" variant="ghost" icon="delete" title={`Remove ${kind}`} onClick={() => onChange(rows.filter((_, idx) => idx !== i))} disabled={rows.length === 1} />
          </div>
        );
      })}
      <Button size="sm" variant="secondary" icon="add" onClick={() => onChange([...rows, newRow()])}>
        Add {kind}
      </Button>
    </div>
  );
}

// A row is complete when it has a value (or its action needs none)
export function rowsComplete(rows: Row[], options: RuleOption[], field: "attribute" | "type") {
  return rows.length > 0 && rows.every((r) => options.find((o) => o.id === r[field])?.noValue || r.value.trim());
}
