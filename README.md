# Flingit

Flingit is an open source desktop app that moves photos and videos between iPhone or Android phones and your computer at original quality.

> **Status: early development.** Receiving and sending over local Wi-Fi have a first working version. They still need testing on more iPhone and Android phones, networks and desktop systems.

## Goal

- **iPhone and Android are equal.** Both are first-class senders, and features are designed for both from the start.
- **Original quality.** The received file should be byte-for-byte identical to the file sent: no compression, resizing, conversion or metadata removal.
- **Local first.** Local Wi-Fi is the planned main transfer method, because it can serve both platforms.

See [platform support](docs/platform-support.md) for the plan and [architecture](docs/architecture.md) for how the code fits together.

## Receive

1. Connect the phone and the computer to the same Wi-Fi.
2. Open **Receive** and select **Show QR code**.
3. Scan the code with the phone's camera, open the link and choose photos or videos.

Files are saved in the `Flingit` folder inside your Pictures folder, unless you choose another one in **Settings**. The phone needs no app. There is no size limit, only the free space on your disk.

The first time, your firewall may ask whether Flingit may use the network.

## Send

Open **Send**, select **Choose files** and scan the code. Each file can be opened or saved on the phone, and videos play without downloading them first. One code works in both directions until you select **Stop**.

## Settings

| Setting | What it does | Default |
| --- | --- | --- |
| Language | English or Arabic, for the app and the phone page | Your system's |
| Save to | Where received files go | `Pictures/Flingit` |
| Sort into folders | A folder for each day, or for iPhone and Android | Off |
| Skip files you already have | Does not save an identical file twice | On |
| Keep the original date | Uses the date the phone gives for a file | On |
| Close when unused | Ends a forgotten link | 30 minutes |

## Privacy

The connection stays on your local network but is **not encrypted**. Use a Wi-Fi network you trust. See [SECURITY.md](SECURITY.md).

## Setup

You need:

- [Node.js](https://nodejs.org) 20.9 or newer
- [pnpm](https://pnpm.io/installation) 10
- [Rust](https://rustup.rs) stable, 1.92 or newer
- The [Tauri system dependencies](https://v2.tauri.app/start/prerequisites/) for your operating system

Then run:

```sh
pnpm install
pnpm tauri dev
```

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm tauri dev` | Runs the desktop app with live reload |
| `pnpm tauri build` | Builds the desktop app and its installers |
| `pnpm dev` | Runs only the UI at `http://localhost:3000` |
| `pnpm build` | Exports the UI to `out/` |
| `pnpm lint` | Runs ESLint |
| `pnpm typecheck` | Runs TypeScript |

Run these inside `src-tauri/`: `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo check` and `cargo test`. A release build of the Rust code needs `out/`, so run `pnpm build` first.

## Structure

```text
src/                 UI (Next.js, exported as static files)
  app/               Pages, layout and design tokens (globals.css)
  components/        layout/, transfer/, ui/ and icons/
  config/            Navigation and product name
  i18n/              English and Arabic texts
  hooks/  lib/       Sidebar state, motion values, Rust calls
  types/             Types shared with Rust
src-tauri/           Desktop app (Rust, Tauri 2)
  src/commands/      Commands the UI can call
  src/devices/       Phone platforms
  src/transfer/      Local Wi-Fi server and the phone page
  src/settings.rs    Saved settings
  src/storage/       Checks and saves files
  capabilities/      What the window may do
scripts/             Build helper for Windows exports
docs/                Architecture and platform support
```

Press <kbd>Ctrl</kbd>+<kbd>B</kbd> (<kbd>Cmd</kbd>+<kbd>B</kbd> on macOS) to collapse the sidebar.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). Report security problems as described in [SECURITY.md](SECURITY.md).

## License

Flingit's own code is available under the [MIT License](LICENSE). Three parts come from others:

- **Icons** are from [Iconsax](https://iconsax.io), installed through the `iconsax-reactjs` package. The package is MIT, but the [Iconsax terms](https://docs.iconsax.io/license-and-terms/license) cover the artwork and do not allow sharing the icon files on their own. Do not copy icon SVGs into this repository.
- **Flags** are from [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons), under the MIT License.
- **Figtree**, the bundled font, uses the [SIL Open Font License 1.1](src/app/fonts/OFL.txt).
