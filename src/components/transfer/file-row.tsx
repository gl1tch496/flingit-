"use client";

import { motion } from "motion/react";
import { memo, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { isVideo } from "@/lib/format";
import { offsets, transitions } from "@/lib/motion";

interface FileRowProps {
  name: string;
  detail: string;
  /** The place in the list. A row only slides to a new place when this changes. */
  index: number;
  /** From 0 to 1. Leave it out for a file that is not moving. */
  progress?: number;
  /** Shows a check mark. */
  done?: boolean;
  /** Controls at the end of the row. */
  children?: ReactNode;
}

/** Remembered, because every progress update renders the whole list. */
export const FileRow = memo(function FileRow({ name, detail, progress, done, children }: FileRowProps) {
  return (
    <motion.li
      layout="position"
      className="relative flex h-15 shrink-0 items-center gap-3 overflow-hidden rounded-control border border-line bg-surface ps-2.5 pe-3.5 text-sm"
      initial={{ opacity: 0, y: offsets.arrive }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitions.arrive}
    >
      <FileIcon video={isVideo(name)} />
      <span className="min-w-0 flex-1">
        {/* Names keep their own direction, but line up with the rest. */}
        <span dir="auto" className="block truncate font-medium rtl:text-right">
          {name}
        </span>
        <span className="block truncate text-xs text-muted tabular-nums">{detail}</span>
      </span>
      {done && <Icon name="done" size={20} tone="brand" />}
      {children}
      {progress !== undefined && (
        <span
          role="progressbar"
          aria-label={name}
          aria-valuenow={Math.round(progress * 100)}
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left rtl:origin-right bg-(image:--brand-mesh)"
          style={{ scale: `${progress} 1` }}
        />
      )}
    </motion.li>
  );
});

/** A photo or video as a small plate of brushed metal in the logo colors. */
function FileIcon({ video }: { video: boolean }) {
  return (
    <span className="shrink-0 rounded-tooltip bg-(image:--metal-edge) p-px">
      <span className="grid size-9.5 place-items-center rounded-[calc(var(--radius-tooltip)-1px)] bg-(image:--metal-plate) text-on-brand">
        <Icon name={video ? "video" : "photo"} size={22} tone="inherit" solid />
      </span>
    </span>
  );
}
