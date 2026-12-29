/**
 * Works around a Next.js bug on Windows (seen in 16.5.3).
 *
 * The router asks for `history/__next.history.__PAGE__.txt`, but on Windows
 * the export writes `history/__next.history/__PAGE__.txt`. Tauri answers
 * missing files with index.html, so links would silently stop working.
 * This moves the files to the names the router expects. Other systems already
 * write the right names, so nothing happens there.
 */
import { readdir, rename, rm } from "node:fs/promises";
import path from "node:path";

const outDir = path.resolve(import.meta.dirname, "../out");
const entries = await readdir(outDir, { recursive: true, withFileTypes: true });

const segmentDirs = entries.filter(
  (entry) =>
    entry.isDirectory() &&
    entry.name.startsWith("__next.") &&
    !path.relative(outDir, entry.parentPath).includes("__next."),
);

for (const dir of segmentDirs) {
  const source = path.join(dir.parentPath, dir.name);
  const files = await readdir(source, { recursive: true, withFileTypes: true });

  for (const file of files.filter((entry) => entry.isFile())) {
    const from = path.join(file.parentPath, file.name);
    const flatName = path.relative(dir.parentPath, from).split(path.sep).join(".");
    await rename(from, path.join(dir.parentPath, flatName));
  }

  await rm(source, { recursive: true });
}
