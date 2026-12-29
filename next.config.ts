import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tauri serves plain files, so the whole app is exported to `out/`.
  output: "export",
  images: { unoptimized: true },
  // Pin the root so lockfiles in parent folders are ignored.
  turbopack: { root: import.meta.dirname },
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
