import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { sidebarInitScript } from "@/config/navigation";
import { site } from "@/config/site";
import { languageInitScript } from "@/i18n";
import { motionCssVariables } from "@/lib/motion";
import "./globals.css";

const figtree = localFont({
  src: "./fonts/Figtree-Variable.ttf",
  variable: "--font-figtree",
  weight: "300 900",
  display: "block",
  // The generated Arial fallback would also draw Arabic. The system font does it better.
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: site.name,
  description: site.description,
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The init script changes attributes on <html> before React starts.
    <html
      lang="en"
      className={figtree.variable}
      style={motionCssVariables}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${languageInitScript};${sidebarInitScript}` }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
