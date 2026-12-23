import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "poyraz-ui/molecules";
import { ThemeProvider } from "@/components/theme-provider";
import { WebMcp } from "@/components/web-mcp";
import { AGENT_META } from "@/lib/agent/markdown";
import { AGENT_SITE } from "@/lib/agent/site";

export const metadata: Metadata = {
  metadataBase: new URL(AGENT_SITE.url),
  title: "Poyraz Avsever's UI Kit - Poyraz UI - Minimal React Components",
  description:
    "Poyraz UI is a minimal design system built with React, Next.js, Tailwind CSS v4, and Radix UI. It offers a collection of clean, accessible components that you can customize to create your own unique designs.",
  icons: "/favicon.ico",
  other: AGENT_META,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider>
          {children}
          <Toaster />
          <WebMcp />
        </ThemeProvider>
      </body>
    </html>
  );
}
