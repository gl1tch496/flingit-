import { Channel, invoke, isTauri } from "@tauri-apps/api/core";
import type { AppInfo } from "@/types/app";
import type { Photo, TransferSnapshot } from "@/types/transfer";

/** False when the UI runs in a plain browser with `pnpm dev`. */
export const isDesktopApp = isTauri;

/** Reads the app name and version from Rust. Returns null in a plain browser. */
export async function getAppInfo(): Promise<AppInfo | null> {
  if (!isTauri()) return null;
  return invoke<AppInfo>("get_app_info");
}

/** Calls back with the current state now, and again after every change. */
export async function watchTransfers(onChange: (snapshot: TransferSnapshot) => void): Promise<void> {
  if (!isTauri()) return;
  await invoke("watch_transfers", { onChange: new Channel<TransferSnapshot>(onChange) });
}

export const openLink = () => invoke<void>("open_link");
export const closeLink = () => invoke<void>("close_link");
/** Opens the file picker. Returns how many picked files could not be used. */
export const sharePhotos = () => invoke<number>("share_photos");
export const unsharePhoto = (id: string) => invoke<void>("unshare_photo", { id });
export const openPhotoFolder = () => invoke<void>("open_photo_folder");

export async function listPhotos(): Promise<Photo[]> {
  if (!isTauri()) return [];
  return invoke<Photo[]>("list_photos");
}
