# Contributing

Thanks for helping with Flingit. The project is in early development, so please open an issue before you start a large change.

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
