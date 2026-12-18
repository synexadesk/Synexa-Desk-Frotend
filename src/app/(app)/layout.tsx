import { NavRail } from "@/components/layout/NavRail";
import { TopBar } from "@/components/layout/TopBar";
import { ImpersonationBanner } from "@/components/layout/ImpersonationBanner";
import { PlatformBannerBar } from "@/features/banners/components/PlatformBannerBar";
import { RequireLogin } from "@/components/layout/RequireLogin";
import { Toasts } from "@/components/common/Toasts";
import { TicketAlerts } from "@/features/tickets/components/TicketAlerts";

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Every page here needs a login (otherwise → /auth)
    <RequireLogin>
      <div className="flex h-screen w-screen overflow-hidden bg-theme-canvas text-theme-text-primary transition-colors">
        <NavRail />
        <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden bg-theme-canvas transition-colors ml-16">
          <ImpersonationBanner />
          <PlatformBannerBar />
          <TopBar />
          {/* --app-zoom = font size from Profile settings → Preferences */}
          <main className="flex-1 w-full h-full min-h-0 overflow-hidden bg-theme-canvas" style={{ zoom: "var(--app-zoom, 1)" }}>
            {children}
          </main>
        </div>
        <Toasts />
        <TicketAlerts />
      </div>
    </RequireLogin>
  );
}
