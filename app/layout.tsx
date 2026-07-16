import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: {
    default: "Command-ER",
    template: "%s | Command-ER"
  },
  description: "A searchable command, shortcut, prompt, and workflow reference for developers, admins, editors, designers, creators, streamers, and power users.",
  applicationName: "Command-ER",
  appleWebApp: {
    title: "Command-ER",
    capable: true,
    statusBarStyle: "default"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f8fbff"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
