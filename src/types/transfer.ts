import type { Platform } from "./device";

/** Matches `Photo` in `src-tauri/src/storage/mod.rs`. */
export interface Photo {
  name: string;
  size: number;
  /** Milliseconds since 1970. */
  receivedAt: number;
}

export interface Phone {
  address: string;
  platform: Platform | null;
}

export interface IncomingPhoto {
  id: string;
  name: string;
  received: number;
  total: number;
}

export interface TransferLink {
  url: string;
  /** One string per row, "1" for a dark square. */
  qr: string[];
}

/** A photo on this computer that phones may pick up. */
export interface SharedPhoto {
  id: string;
  name: string;
  size: number;
  pickedUp: boolean;
}

/** Matches `Snapshot` in `src-tauri/src/transfer/transfers.rs`. */
export interface TransferSnapshot {
  link: TransferLink | null;
  phones: Phone[];
  incoming: IncomingPhoto[];
  photos: Photo[];
  photoCount: number;
  shared: SharedPhoto[];
}
