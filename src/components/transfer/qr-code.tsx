"use client";

import { motion } from "motion/react";
import { memo } from "react";
import { useLanguage } from "@/hooks/use-language";
import { transitions } from "@/lib/motion";

/** Empty squares around the code. Cameras need at least four. */
const QUIET_ZONE = 4;
const CORNER = 0.42;

/**
 * Draws one dark square. A corner is only rounded where both neighbors are
 * empty, so touching squares flow together like cast metal.
 */
function squarePath(rows: string[], x: number, y: number): string {
  const dark = (dx: number, dy: number) => rows[y + dy]?.[x + dx] === "1";
  const [up, right, down, left] = [dark(0, -1), dark(1, 0), dark(0, 1), dark(-1, 0)];
  const topLeft = up || left ? 0 : CORNER;
  const topRight = up || right ? 0 : CORNER;
  const bottomRight = down || right ? 0 : CORNER;
  const bottomLeft = down || left ? 0 : CORNER;
  const arc = (radius: number, dx: number, dy: number) =>
    radius ? `a${radius} ${radius} 0 0 1 ${dx * radius} ${dy * radius}` : "";

  return [
    `M${x + topLeft} ${y}`,
    `H${x + 1 - topRight}`,
    arc(topRight, 1, 1),
    `V${y + 1 - bottomRight}`,
    arc(bottomRight, -1, 1),
    `H${x + bottomLeft}`,
    arc(bottomLeft, -1, -1),
    `V${y + topLeft}`,
    arc(topLeft, 1, -1),
    "Z",
  ].join("");
}

function codePath(rows: string[]): string {
  return rows
    .flatMap((row, y) => Array.from(row, (cell, x) => (cell === "1" ? squarePath(rows, x, y) : "")))
    .join("");
}

/** The link as a QR code, cut into a plate of brushed metal. */
export const QrCode = memo(function QrCode({ rows }: { rows: string[] }) {
  const { t } = useLanguage();
  const size = rows.length;
  const viewBox = [-QUIET_ZONE, -QUIET_ZONE, size + 2 * QUIET_ZONE, size + 2 * QUIET_ZONE].join(" ");

  return (
    <motion.div
      className="shrink-0 rounded-card bg-(image:--metal-edge) p-0.5"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={transitions.arrive}
    >
      <div className="relative size-64 overflow-hidden rounded-[calc(var(--radius-card)-2px)] bg-(image:--metal-plate) short:size-56">
        <div aria-hidden="true" className="metal-shine" />
        <svg
          role="img"
          aria-label={t.link.qrLabel}
          viewBox={viewBox}
          className="relative size-full"
        >
          <defs>
            <linearGradient id="qr-metal" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={size} y2={size}>
              {[0, 25, 50, 75, 100].map((offset, index) => (
                <stop
                  key={offset}
                  offset={`${offset}%`}
                  style={{ stopColor: index % 2 ? "var(--color-gunmetal)" : "var(--color-on-brand)" }}
                />
              ))}
            </linearGradient>
          </defs>
          {/* The thin outline closes hairline gaps between touching squares. */}
          <path d={codePath(rows)} fill="url(#qr-metal)" stroke="url(#qr-metal)" strokeWidth="0.03" />
        </svg>
      </div>
    </motion.div>
  );
});
