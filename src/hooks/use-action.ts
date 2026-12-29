"use client";

import { useState } from "react";
import { isDesktopApp } from "@/lib/tauri";

/** Runs a Rust command from a button, and keeps what to tell the user. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  /** The action may return a message to show. */
  async function run(action: () => Promise<string | void>) {
    if (!isDesktopApp()) {
      setMessage("Open the Flingit desktop app to move photos.");
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      setMessage((await action()) ?? null);
    } catch (reason) {
      setMessage(String(reason));
    } finally {
      setBusy(false);
    }
  }

  return { busy, message, run };
}
