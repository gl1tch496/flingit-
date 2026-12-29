import type { ComponentProps } from "react";
import { Icon, type IconName } from "@/components/icons";
import { cn } from "@/lib/cn";

interface ButtonProps extends ComponentProps<"button"> {
  variant?: "primary" | "secondary";
  icon?: IconName;
}

const variants = {
  primary: "bg-(image:--brand-mesh) text-on-brand",
  secondary: "border border-line bg-raised text-ink hover:border-line-strong",
};

export function Button({ variant = "primary", type = "button", icon, className, children, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "interactive inline-flex h-11 items-center justify-center gap-2 rounded-control px-5 text-sm font-semibold",
        "hover:-translate-y-px active:translate-y-0 active:scale-[0.98]",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    >
      {icon && <Icon name={icon} size={20} tone="inherit" />}
      {children}
    </button>
  );
}
