import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/icons/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          name: "iconsax-reactjs",
          message: "Use <Icon> from @/components/icons instead.",
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "src-tauri/**", "next-env.d.ts"]),
]);
