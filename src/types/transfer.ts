import type { Platform } from "./device";

/** Matches `MediaFile` in `src-tauri/src/storage/mod.rs`. */
export interface MediaFile {
  name: string;
  /** The folder inside the save folder, or empty. */
  folder: string;
  size: number;
  /** Milliseconds since 1970. */
  receivedAt: number;
}

export interface Phone {
  address: string;
  platform: Platform | null;
}

export interface IncomingFile {
  id: string;
  name: string;
  received: number;
  total: number;
  /** Average bytes per second. */
  speed: number;
}

export interface TransferLink {
  url: string;
  /** One string per row, "1" for a dark square. */
  qr: string[];
}

/** A file on this computer that phones may pick up. */
export interface SharedItem {
  id: string;
  name: string;
  size: number;
  pickedUp: boolean;
}

/** Matches `Snapshot` in `src-tauri/src/transfer/transfers.rs`. */
export interface TransferSnapshot {
  link: TransferLink | null;
  phones: Phone[];
  incoming: IncomingFile[];
  files: MediaFile[];
  fileCount: number;
  shared: SharedItem[];
}
