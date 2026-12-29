"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface ChoiceProps<Value extends string | number> {
  label: string;
  value: Value;
  options: readonly { value: Value; label: string; icon?: ReactNode }[];
  onValueChange: (value: Value) => void;
  disabled?: boolean;
}

/** A row of options where exactly one is active. */
export function Choice<Value extends string | number>({ label, value, options, onValueChange, disabled }: ChoiceProps<Value>) {
  const name = useId();

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex rounded-control border border-line bg-raised p-1"
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "interactive relative flex h-8 cursor-pointer items-center gap-2 rounded-tooltip px-3 text-xs font-semibold",
            "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-periwinkle",
            option.value === value
              ? "bg-(image:--brand-mesh) text-on-brand"
              : "text-muted hover:text-ink",
          )}
        >
          <input
            type="radio"
            name={name}
            className="absolute inset-0 cursor-pointer opacity-0"
            checked={option.value === value}
            disabled={disabled}
            onChange={() => onValueChange(option.value)}
          />
          {option.icon}
          {option.label}
        </label>
      ))}
    </div>
  );
}
