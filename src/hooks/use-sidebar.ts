"use client";

import { useSyncExternalStore } from "react";
import { SIDEBAR_COLLAPSED, SIDEBAR_STORAGE_KEY } from "@/config/navigation";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function isCollapsed() {
  return document.documentElement.dataset.sidebar === SIDEBAR_COLLAPSED;
}

export function toggleSidebar() {
  const next = isCollapsed() ? "expanded" : SIDEBAR_COLLAPSED;
  document.documentElement.dataset.sidebar = next;
  try {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, next);
  } catch {
    // Storage can be unavailable. The sidebar still works for this session.
  }
  listeners.forEach((listener) => listener());
}

export function useSidebar() {
  const collapsed = useSyncExternalStore(subscribe, isCollapsed, () => false);
  return { collapsed, toggle: toggleSidebar };
}
