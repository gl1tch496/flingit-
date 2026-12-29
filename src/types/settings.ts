export type Organize = "off" | "day" | "phone";

/** Matches `Options` in `src-tauri/src/settings.rs`. */
export interface Options {
  organize: Organize;
  skipDuplicates: boolean;
  keepDates: boolean;
  /** Zero means never. */
  closeAfterMinutes: number;
}

/** Matches `Settings` in `src-tauri/src/settings.rs`. */
export interface Settings extends Options {
  folder: string;
  customFolder: boolean;
}
