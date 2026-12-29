"use client";

import { useEffect, useSyncExternalStore } from "react";
import { directionOf, LANGUAGE_STORAGE_KEY, messages, type Language } from "@/i18n";
import { syncLanguage } from "@/lib/tauri";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const current = (): Language => (document.documentElement.lang === "ar" ? "ar" : "en");

export function setLanguage(language: Language) {
  const root = document.documentElement;
  root.lang = language;
  root.dir = directionOf(language);
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Storage can be unavailable. The language still works for this session.
  }
  listeners.forEach((listener) => listener());
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, current, (): Language => "en");
  return { language, direction: directionOf(language), t: messages[language] };
}

/** Shows the page once its language is ready, and tells Rust for the phone page. */
export function useLanguageSync() {
  const { language } = useLanguage();

  useEffect(() => {
    // The first render always has the English text of the static files.
    if (language !== current()) return;
    document.documentElement.dataset.ready = "";
    syncLanguage(language).catch((error: unknown) => console.error("set_language failed", error));
  }, [language]);
}
