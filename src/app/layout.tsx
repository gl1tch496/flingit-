import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { sidebarInitScript } from "@/config/navigation";
import { site } from "@/config/site";
import { motionCssVariables } from "@/lib/motion";
import "./globals.css";

const figtree = localFont({
  src: "./fonts/Figtree-Variable.ttf",
  variable: "--font-figtree",
  weight: "300 900",
  display: "block",
});

export const metadata: Metadata = {
  title: site.name,
  description: site.description,
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The init script changes an attribute on <html> before React starts.
    <html
      lang="en"
      className={figtree.variable}
      style={motionCssVariables}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: sidebarInitScript }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
