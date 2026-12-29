<p align="center">
  <img src="docs/images/pages/contributing.webp" alt="Contributing. Everything you need for your first pull request." width="100%">
</p>

<h1 align="center">Contributing</h1>

<p align="center">
  <a href="README.md">Home</a> ·
  <b>Contributing</b> ·
  <a href="CODE_OF_CONDUCT.md">Code of conduct</a> ·
  <a href="SECURITY.md">Security</a> ·
  <a href="docs/architecture.md">Architecture</a> ·
  <a href="docs/platform-support.md">Platform support</a>
</p>

Thanks for helping with Flingit. The project is in early development, so please open an issue before you start a large change.

<p align="center">
  <img src="docs/images/pages/contributing-1.webp" alt="1. Talk first. Open an issue before you start a large change." width="32%">
  <img src="docs/images/pages/contributing-2.webp" alt="2. Run the checks. Lint, types, build and the Rust tests must all pass." width="32%">
  <img src="docs/images/pages/contributing-3.webp" alt="3. Open a pull request. Fill in the template and say how you tested it." width="32%">
</p>

## Before you open a pull request

1. Follow the setup steps in the [README](README.md).
2. Run the checks:

   ```sh
   pnpm lint
   pnpm typecheck
   pnpm build
   cd src-tauri
   cargo fmt --check
   cargo clippy -- -D warnings
   cargo check
   cargo test
   ```

3. Fill in the pull request template.

## Rules

- **Treat iPhone and Android equally** in the UI, types and docs. If a method works on only one platform, say so and explain what the other platform uses.
- **Do not describe planned features as working.**
- **Colors** come from the tokens in `src/app/globals.css`. Do not write color values in components.
- **Motion** values come from `src/lib/motion.ts`, and must respect reduced motion.
- **Icons** go through `<Icon>` in `src/components/icons`. Use Iconsax only, and do not commit icon SVG files.
- **Platforms** are shown with the neutral phone icon and the text "iPhone" or "Android". Do not add platform or technology logos.
- **Dependencies and permissions** need a reason. Discuss new ones in an issue first.
- **The UI is a static export.** Do not add API routes, server actions or middleware.

<p align="center">
  <img src="docs/images/en/footer.webp" alt="Scan it. Fling it. Done." width="100%">
</p>
