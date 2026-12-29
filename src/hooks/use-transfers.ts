"use client";

import { useSyncExternalStore } from "react";
import { watchTransfers } from "@/lib/tauri";
import type { TransferSnapshot } from "@/types/transfer";

const empty: TransferSnapshot = {
  link: null,
  phones: [],
  incoming: [],
  files: [],
  fileCount: 0,
  shared: [],
};

/** Keeps the parts that did not change, so the QR code is not drawn again. */
function reuse(next: TransferSnapshot): TransferSnapshot {
  if (!next.link || next.link.url !== snapshot.link?.url) return next;
  return { ...next, link: snapshot.link };
}

let snapshot = empty;
let watching = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  // One watcher for the whole app, so the state survives page changes.
  if (!watching) {
    watching = true;
    watchTransfers((next) => {
      snapshot = reuse(next);
      listeners.forEach((notify) => notify());
    }).catch((error: unknown) => {
      watching = false;
      console.error("watch_transfers failed", error);
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

/** The live state of the open link from Rust. */
export function useTransfers(): TransferSnapshot {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => empty,
  );
}
