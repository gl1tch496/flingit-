"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { Tooltip } from "@/components/ui/tooltip";
import type { NavigationItem } from "@/config/navigation";
import { cn } from "@/lib/cn";

interface SidebarItemProps {
  item: NavigationItem;
  label: string;
  active: boolean;
  collapsed: boolean;
}

export function SidebarItem({ item, label, active, collapsed }: SidebarItemProps) {
  return (
    <li className="relative h-(--sidebar-item-height)">
      <Tooltip content={label} disabled={!collapsed}>
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "interactive group flex h-(--sidebar-item-height) items-center overflow-hidden rounded-control",
            "text-sm font-medium active:scale-[0.98]",
            active ? "text-ink" : "text-muted hover:bg-surface-hover hover:text-ink",
          )}
        >
          <span className="grid w-12 shrink-0 place-items-center">
            <Icon
              name={item.icon}
              tone={active ? "brand" : "muted"}
              className="interactive group-hover:text-ink"
            />
          </span>
          <span className="sidebar-label">
            <span className="interactive inline-block group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
              {label}
            </span>
          </span>
        </Link>
      </Tooltip>
    </li>
  );
}
