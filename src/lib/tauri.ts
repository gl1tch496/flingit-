import { Channel, invoke, isTauri } from "@tauri-apps/api/core";
import type { Language } from "@/i18n";
import type { AppInfo } from "@/types/app";
import type { Options, Settings } from "@/types/settings";
import type { MediaFile, TransferSnapshot } from "@/types/transfer";

/** False when the UI runs in a plain browser with `pnpm dev`. */
export const isDesktopApp = isTauri;

/** Reads the app name and version from Rust. Returns null in a plain browser. */
export async function getAppInfo(): Promise<AppInfo | null> {
  if (!isTauri()) return null;
  return invoke<AppInfo>("get_app_info");
}

/** Returns null in a plain browser. */
export async function getSettings(): Promise<Settings | null> {
  if (!isTauri()) return null;
  return invoke<Settings>("get_settings");
}

/** Tells Rust which language the phone page should use. */
export async function syncLanguage(language: Language): Promise<void> {
  if (isTauri()) await invoke("set_language", { language });
}

export const saveOptions = (options: Options) => invoke<Settings>("save_options", { options });
/** Opens the folder picker. Nothing changes if the user cancels. */
export const chooseFolder = (title: string) => invoke<Settings>("choose_folder", { title });
export const resetFolder = () => invoke<Settings>("reset_folder");

/** Calls back with the current state now, and again after every change. */
export async function watchTransfers(onChange: (snapshot: TransferSnapshot) => void): Promise<void> {
  if (!isTauri()) return;
  await invoke("watch_transfers", { onChange: new Channel<TransferSnapshot>(onChange) });
}

export const openLink = () => invoke<void>("open_link");
export const closeLink = () => invoke<void>("close_link");
/** Opens the file picker. Returns how many picked files could not be used. */
export const shareFiles = (title: string, filter: string) =>
  invoke<number>("share_files", { title, filter });
export const unshareFile = (id: string) => invoke<void>("unshare_file", { id });
export const openFolder = () => invoke<void>("open_folder");

export async function listFiles(): Promise<MediaFile[]> {
  if (!isTauri()) return [];
  return invoke<MediaFile[]>("list_files");
}
