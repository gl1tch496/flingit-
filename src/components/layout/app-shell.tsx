"use client";

import { motion, MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { GradientDefs } from "@/components/icons";
import { useLanguageSync } from "@/hooks/use-language";
import { toggleSidebar } from "@/hooks/use-sidebar";
import { offsets, transitions } from "@/lib/motion";
import { Sidebar } from "./sidebar";
import { Waves } from "./waves";

const subscribeToNothing = () => () => {};

/** False for the first page, so the app never starts with a fade. */
const useHydrated = () =>
  useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  useLanguageSync();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const modifier = event.ctrlKey !== event.metaKey;
      if (!modifier || event.altKey || event.shiftKey || event.repeat) return;
      if (event.key.toLowerCase() !== "b") return;
      event.preventDefault();
      toggleSidebar();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <GradientDefs />
      <Waves />
      <Sidebar />
      <main className="app-main">
        <div className="app-content">
          <motion.div
            key={pathname}
            className="flex flex-1 flex-col"
            initial={hydrated && { opacity: 0, y: offsets.page }}
            animate={{ opacity: 1, y: 0 }}
            transition={transitions.page}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </MotionConfig>
  );
}
