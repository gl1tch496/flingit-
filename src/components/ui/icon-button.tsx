import type { ComponentProps } from "react";
import { Icon, type IconName } from "@/components/icons";
import { cn } from "@/lib/cn";

interface IconButtonProps extends Omit<ComponentProps<"button">, "children"> {
  icon: IconName;
  /** Required, because the button has no visible text. */
  label: string;
}

export function IconButton({ icon, label, type = "button", className, ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        "interactive grid size-12 place-items-center rounded-control text-muted hover:bg-raised hover:text-ink",
        "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <Icon name={icon} tone="inherit" />
    </button>
  );
}
