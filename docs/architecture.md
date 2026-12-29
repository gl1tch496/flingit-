<p align="center">
  <img src="images/pages/architecture.webp" alt="Architecture. How the phone, the Rust backend and the UI fit together." width="100%">
</p>

<h1 align="center">Architecture</h1>

<p align="center">
  <a href="../README.md">Home</a> ·
  <a href="../CONTRIBUTING.md">Contributing</a> ·
  <a href="../CODE_OF_CONDUCT.md">Code of conduct</a> ·
  <a href="../SECURITY.md">Security</a> ·
  <b>Architecture</b> ·
  <a href="platform-support.md">Platform support</a>
</p>

Flingit is a [Tauri 2](https://v2.tauri.app) app: a Rust backend and a web UI inside the system webview.

<p align="center">
  <img src="images/pages/diagram.webp" alt="Diagram. The phone and the Rust backend exchange files over local Wi-Fi. The Rust backend sends live state to the app window, and the window sends commands back." width="100%">
</p>

## UI

- Next.js App Router with `output: "export"`. `pnpm build` writes plain files to `out/`, and Tauri bundles them. There is no server at runtime.
- On Windows, `scripts/fix-windows-export.mjs` runs after the export. It corrects file names that Next.js writes wrongly there, which would break navigation in the built app.
- The font and all assets are bundled, so the UI works offline.
- `src/app/globals.css` holds every design token. Tailwind's own palette is removed, so only those colors exist.
- `src/lib/motion.ts` holds every duration, easing and spring. The root layout passes the same values to CSS.
- The waves are drawn 20 times a second, not at the full rate of the screen. They move so slowly that it looks the same. While the window is minimized on Windows, `lib.rs` tells the page to pause all motion.

### Sidebar

The collapsed state is an attribute on `<html>`, saved in `localStorage`. A small script in `<head>` restores it before the first paint, so it never flashes. CSS animates the sidebar width. The page itself keeps its width and only slides, so its content never re-wraps.

### Languages

- `src/i18n/en.ts` and `src/i18n/ar.ts` hold every text. TypeScript fails if a key is missing. The phone page has its own list in `transfer/phone/text.js`.
- The language is saved in `localStorage` and set on `<html>` before the first paint, like the sidebar. The UI also sends it to Rust, for the phone page.
- Arabic mirrors the whole layout. Use `ms-`, `pe-`, `start` and `end` classes instead of left and right.
- Rust errors have a code, and the UI turns it into a sentence.

## Backend

| Module | Purpose |
| --- | --- |
| `commands/` | Functions the UI can call |
| `devices/` | The phone platforms, `ios` and `android` |
| `transfer/` | The local Wi-Fi server, its phone page, and the live state of the link. Bluetooth is only planned |
| `storage/` | Checks formats, cleans names and saves files |
| `settings.rs` | The choices from the Settings page, saved as JSON in the app's config folder |
| `state.rs` | State shared between commands |
| `error.rs` | The backend error type |

## Calling Rust from the UI

Settings calls `getAppInfo()` in `src/lib/tauri.ts`, which calls the `get_app_info` command. To add a command:

1. Write it in `src-tauri/src/commands/` and register it in `lib.rs`.
2. Add its name to `build.rs`.
3. Allow it in `src-tauri/capabilities/default.json`.
4. Add a typed function for it in `src/lib/tauri.ts`.

A window can only call the commands its capability allows.

## Moving files

1. `open_link` picks the computer's address on the current network, creates a random secret and starts a small web server (`transfer/local_network.rs`).
2. The UI draws the link as a QR code. The phone opens it and gets the page in `transfer/phone/`.
3. The page sends each file as the raw request body, up to three at once. Rust reserves the disk space, writes it to a temporary file, checks the format and the size, then gives it its real name. Settings are read for every file, so changes apply at once. If the same file is already there, the new copy is dropped after comparing every byte.
4. `Transfers` holds the state and sends a full snapshot to the UI after every change, through the channel from `watch_transfers`.
5. `share_files` opens the system file picker, from Rust only. The phone page asks for the list of shared files every two seconds and downloads them by random id. They are streamed from disk, so their size does not matter, and byte ranges let phones play and skip through videos.
6. `close_link` ends the server, the secret and any unfinished upload.

## Shared types

These pairs must match:

| TypeScript | Rust |
| --- | --- |
| `Platform` in `src/types/device.ts` | `Platform` in `devices/platform.rs` |
| `TransferSnapshot` in `src/types/transfer.ts` | `Snapshot` in `transfer/transfers.rs` |
| `MediaFile` in `src/types/transfer.ts` | `MediaFile` in `storage/mod.rs` |
| `Settings` and `Options` in `src/types/settings.ts` | `Settings` and `Options` in `settings.rs` |
| `Language` in `src/i18n/index.ts` | `Language` in `settings.rs` |
| `AppInfo` in `src/types/app.ts` | `AppInfo` in `commands/app.rs` |

## App icon

`src-tauri/app-icon.png` is the original logo. Run `pnpm tauri icon src-tauri/app-icon.png` to rebuild the files in `src-tauri/icons/`, and keep only `icon.png` and the ones listed in `tauri.conf.json`. Then run `cargo clean -p flingit` (add `--release` for release builds) in `src-tauri/`, because Cargo does not notice changed icons. `public/logo.png` is a small copy for the sidebar.

<p align="center">
  <img src="images/en/footer.webp" alt="Scan it. Fling it. Done." width="100%">
</p>
