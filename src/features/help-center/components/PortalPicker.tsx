"use client";

import { Select } from "@/components/ui/select";
import { useHelpCenterStore } from "../hooks/useHelpCenterStore";

// Which portal (brand) you are editing — shown in the title bar of every Help Center page
export function PortalPicker() {
  const { portals, portalId, setPortal } = useHelpCenterStore();
  return (
    <Select value={portalId} onChange={(e) => setPortal(e.target.value)} aria-label="Portal" className="h-8">
      {portals.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </Select>
  );
}
