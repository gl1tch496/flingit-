"use client";

import { useState } from "react";
import { describeError } from "@/i18n";
import { isDesktopApp } from "@/lib/tauri";
import { useLanguage } from "./use-language";

/** Runs a Rust command from a button, and keeps what to tell the user. */
export function useAction() {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  /** The action may return a message to show. */
  async function run(action: () => Promise<string | void>) {
    if (!isDesktopApp()) {
      setMessage(t.common.desktopOnly);
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      setMessage((await action()) ?? null);
    } catch (reason) {
      setMessage(describeError(reason, t));
    } finally {
      setBusy(false);
    }
  }

  return { busy, message, run };
}
