<h1 align="center">Flingit</h1>

<p align="center">
  <img src="docs/images/hero.webp" alt="Flingit moves photos and videos between your phone and computer at original quality. The desktop app shows a QR code next to files that are arriving, and a phone shows the linked page." width="100%">
</p>

<p align="center">
  <b>An open source desktop app that moves photos and videos between iPhone or Android phones and your computer.</b><br>
  No cable, no account and no compression.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-CBDBFF?style=flat-square&labelColor=141414" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/Phones-iPhone_and_Android-CBDBFF?style=flat-square&labelColor=141414" alt="Phones: iPhone and Android">
  <img src="https://img.shields.io/badge/Languages-English_and_Arabic-CBDBFF?style=flat-square&labelColor=141414" alt="Languages: English and Arabic">
  <img src="https://img.shields.io/badge/Status-Early_development-CBDBFF?style=flat-square&labelColor=141414" alt="Status: Early development">
</p>

<p align="center">
  <a href="#how-it-works">How it works</a> ·
  <a href="#a-closer-look">Screenshots</a> ·
  <a href="#get-started">Get started</a> ·
  <a href="#settings">Settings</a> ·
  <a href="#contributing">Contributing</a>
</p>

> [!NOTE]
> Flingit is in early development and has no installer yet. It is developed on Windows. It still needs testing on macOS, Linux and more phones.

## Why Flingit

<p align="center">
  <img src="docs/images/any-size.webp" alt="Any size. Photos and videos without a limit. Only your free disk space counts." width="32%">
  <img src="docs/images/original.webp" alt="Original quality. Every byte arrives unchanged. Nothing is compressed or converted." width="32%">
  <img src="docs/images/both-ways.webp" alt="Both ways. One QR code to receive from your phone and to send back to it." width="32%">
</p>

<p align="center">
  <img src="docs/images/no-app.webp" alt="No phone app. Scan with the camera. The page opens in the browser of the phone." width="32%">
  <img src="docs/images/local.webp" alt="Stays local. Files move over your own Wi-Fi. No account and no cloud." width="32%">
  <img src="docs/images/languages.webp" alt="English and Arabic. The whole app and the phone page, with a true right to left layout." width="32%">
</p>

## How it works

<p align="center">
  <img src="docs/images/step-1.webp" alt="1. Show the code. Open Receive or Send on your computer." width="32%">
  <img src="docs/images/step-2.webp" alt="2. Scan it. Use the camera of your iPhone or Android phone." width="32%">
  <img src="docs/images/step-3.webp" alt="3. Pick your files. They start moving right away, three at a time." width="32%">
</p>

- **Both devices need the same Wi-Fi.** The first time, your firewall may ask whether Flingit may use the network.
- **Received files** go to the `Flingit` folder inside your Pictures folder, unless you choose another one.
- **Sent files** can be opened or saved on the phone. Videos can play without downloading them first.
- **Stop** ends the link for good. The next QR code is always a new one.

> [!TIP]
> Phones may convert or compress a file before Flingit gets it. **Browse files** on the phone page helps to get the original. See [platform support](docs/platform-support.md).

## A closer look

<table>
  <tr>
    <td width="50%"><img src="docs/images/receive.webp" alt="The Receive page with a metallic QR code and files arriving" width="100%"><br><p align="center"><b>Receive</b>, with live speed</p></td>
    <td width="50%"><img src="docs/images/send.webp" alt="The Send page with files that were opened on the phone" width="100%"><br><p align="center"><b>Send</b> to your phone</p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/settings-arabic.webp" alt="The Settings page in Arabic, with the menu on the right" width="100%"><br><p align="center"><b>Arabic</b>, fully mirrored</p></td>
    <td width="50%"><img src="docs/images/phone.webp" alt="The phone page with files to save and buttons to choose photos or videos" width="100%"><br><p align="center"><b>The phone page</b>, right in the browser</p></td>
  </tr>
</table>

<sub>Screenshots show sample files.</sub>

## Built with

<table align="center">
  <tr>
    <td align="center" width="110"><a href="https://v2.tauri.app"><img src="docs/images/stack/tauri.svg" alt="" width="56"><br><b>Tauri 2</b></a><br><sub>App shell</sub></td>
    <td align="center" width="110"><a href="https://www.rust-lang.org"><img src="docs/images/stack/rust.svg" alt="" width="56"><br><b>Rust</b></a><br><sub>Transfers</sub></td>
    <td align="center" width="110"><a href="https://nextjs.org"><img src="docs/images/stack/nextdotjs.svg" alt="" width="56"><br><b>Next.js</b></a><br><sub>UI, static</sub></td>
    <td align="center" width="110"><a href="https://react.dev"><img src="docs/images/stack/react.svg" alt="" width="56"><br><b>React</b></a><br><sub>Components</sub></td>
    <td align="center" width="110"><a href="https://www.typescriptlang.org"><img src="docs/images/stack/typescript.svg" alt="" width="56"><br><b>TypeScript</b></a><br><sub>Strict types</sub></td>
    <td align="center" width="110"><a href="https://tailwindcss.com"><img src="docs/images/stack/tailwindcss.svg" alt="" width="56"><br><b>Tailwind CSS</b></a><br><sub>Design tokens</sub></td>
    <td align="center" width="110"><a href="https://pnpm.io"><img src="docs/images/stack/pnpm.svg" alt="" width="56"><br><b>pnpm</b></a><br><sub>Packages</sub></td>
  </tr>
</table>

<p align="center">
  Also <a href="https://github.com/tokio-rs/axum">axum</a> and <a href="https://tokio.rs">Tokio</a> for the local server, <a href="https://motion.dev">Motion</a> for animation, <a href="https://iconsax.io">Iconsax</a> for icons and <a href="https://github.com/erikdkennedy/figtree">Figtree</a> for text.
</p>

## Get started

You need [Node.js](https://nodejs.org) 20.9 or newer, [pnpm](https://pnpm.io/installation) 10, [Rust](https://rustup.rs) stable 1.92 or newer, and the [Tauri system dependencies](https://v2.tauri.app/start/prerequisites/) for your operating system.

```sh
git clone https://github.com/gl1tch496/flingit-.git
cd flingit-
pnpm install
pnpm tauri dev
```

<details>
<summary><b>All commands</b></summary>

| Command | What it does |
| --- | --- |
| `pnpm tauri dev` | Runs the desktop app with live reload |
| `pnpm tauri build` | Builds the desktop app and its installers |
| `pnpm dev` | Runs only the UI at `http://localhost:3000` |
| `pnpm build` | Exports the UI to `out/` |
| `pnpm lint` | Runs ESLint |
| `pnpm typecheck` | Runs TypeScript |

Run these inside `src-tauri/`: `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo check` and `cargo test`. A release build of the Rust code needs `out/`, so run `pnpm build` first.

</details>

<details>
<summary><b>Project structure</b></summary>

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

</details>

[Architecture](docs/architecture.md) explains how the parts fit together.

## Settings

| Setting | What it does | Default |
| --- | --- | --- |
| Language | English or Arabic, for the app and the phone page | Your system's |
| Save to | Where received files go | `Pictures/Flingit` |
| Sort into folders | A folder for each day, or for iPhone and Android | Off |
| Skip files you already have | Does not save an identical file twice | On |
| Keep the original date | Uses the date the phone gives for a file | On |
| Close when unused | Ends a forgotten link | 30 minutes |

Press <kbd>Ctrl</kbd>+<kbd>B</kbd> (<kbd>Cmd</kbd>+<kbd>B</kbd> on macOS) to collapse the sidebar.

## Privacy and security

- Files go straight from one device to the other over your local network.
- Every link has a new random secret, and an unused link closes by itself.
- The connection is **not encrypted**, so use a Wi-Fi network you trust.

[SECURITY.md](SECURITY.md) has the details and explains how to report a problem.

## Contributing

Ideas, bug reports and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). Results from real phones and from macOS or Linux help the most.

## License

Flingit's own code is available under the [MIT License](LICENSE). Some parts come from others:

- **Icons** are from [Iconsax](https://iconsax.io), installed through the `iconsax-reactjs` package. The package is MIT, but the [Iconsax terms](https://docs.iconsax.io/license-and-terms/license) cover the artwork and do not allow sharing the icon files on their own. Do not copy icon SVGs into this repository.
- **Flags** are from [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons), under the MIT License.
- **Figtree**, the bundled font, uses the [SIL Open Font License 1.1](src/app/fonts/OFL.txt).
- **Technology logos** are from [Simple Icons](https://simpleicons.org) and belong to their owners.

<p align="center">
  <img src="docs/images/footer.webp" alt="Scan it. Fling it. Done." width="100%">
</p>
