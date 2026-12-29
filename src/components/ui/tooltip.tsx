"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "@/hooks/use-language";
import { cn } from "@/lib/cn";
import { offsets, transitions } from "@/lib/motion";

interface TooltipProps {
  /** Repeats the accessible name of the control, so it is hidden from screen readers. */
  content: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

/** Shows a label after a control, in reading direction, on hover and keyboard focus. */
export function Tooltip({ content, disabled = false, className, children }: TooltipProps) {
  const anchor = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const isRtl = useLanguage().direction === "rtl";
  const open = position !== null && !disabled;

  function show() {
    const box = anchor.current?.getBoundingClientRect();
    if (box) setPosition({ x: isRtl ? window.innerWidth - box.left : box.right, y: box.top + box.height / 2 });
  }

  const hide = () => setPosition(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPosition(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div
      ref={anchor}
      className={className}
      onPointerEnter={show}
      onPointerLeave={hide}
      onPointerDown={hide}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) show();
      }}
      onBlur={hide}
    >
      {children}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key="tooltip"
                aria-hidden="true"
                data-tooltip=""
                className="pointer-events-none fixed z-50 ms-5"
                style={{ [isRtl ? "right" : "left"]: position.x, top: position.y }}
                initial={{ opacity: 0, x: isRtl ? offsets.tooltip : -offsets.tooltip }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={transitions.tooltip}
              >
                <div
                  className={cn(
                    "-translate-y-1/2 rounded-tooltip border border-line-strong bg-raised",
                    "px-3 py-1.5 text-sm font-medium whitespace-nowrap text-ink",
                  )}
                >
                  {content}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
