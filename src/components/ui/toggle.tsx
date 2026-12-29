"use client";

import { cn } from "@/lib/cn";

interface ToggleProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}

export function Toggle({ checked, onCheckedChange, label, disabled }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "interactive inline-flex h-7 w-12 items-center rounded-full border p-0.5",
        "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        checked
          ? "border-transparent bg-(image:--brand-mesh)"
          : "border-line-strong bg-raised hover:border-muted",
      )}
    >
      <span
        className={cn(
          "interactive size-5 rounded-full",
          checked ? "translate-x-5 bg-on-brand rtl:-translate-x-5" : "bg-muted",
        )}
      />
    </button>
  );
}
