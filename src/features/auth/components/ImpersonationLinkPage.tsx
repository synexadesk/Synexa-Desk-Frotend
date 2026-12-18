"use client";

import { useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/providers/AuthProvider";
import type { LoginResponse } from "../hooks/useAuthApi";
import { AuthScreen } from "./AuthScreen";

// The page behind a Super Admin "login link" (/impersonate?token=…): trades the token for a session
export function ImpersonationLinkPage({ token }: { token: string }) {
  const { startSession } = useAuth();
  const [error, setError] = useState("");
  const started = useRef(false); // the link works once: never call it twice

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!token) return setError("This link is not valid any more.");
    apiRequest<LoginResponse>("/super-admin/impersonation/redeem", { method: "POST", body: { token } })
      .then((session) => {
        if (session.stores.length === 0) return setError("This person is not in any store yet, so there is nothing to open.");
        startSession(session);
        window.location.href = "/tickets";
      })
      .catch(() => setError("This link is not valid any more. Ask for a new one."));
  }, [token, startSession]);

  return (
    <AuthScreen>
      <div className="text-center py-8">
        <p className="text-[14px] font-semibold text-theme-text-primary">{error || "Opening OmniDesk…"}</p>
      </div>
    </AuthScreen>
  );
}
