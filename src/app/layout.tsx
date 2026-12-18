import type { Metadata } from "next";
import "@/styles/globals.css";
import { AppProviders } from "@/providers";

export const metadata: Metadata = {
  title: "OmniDesk - Shopify Inbox Management",
  description: "Unified omnichannel customer inbox & AI assistant for Shopify",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0B0F19] dark:bg-[#0B0F19] text-[#F1F5F9] dark:text-[#F1F5F9] font-sans antialiased overflow-hidden select-none">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
