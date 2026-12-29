"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons";
import { Tooltip } from "@/components/ui/tooltip";
import { navigation } from "@/config/navigation";
import { site } from "@/config/site";
import { useLanguage } from "@/hooks/use-language";
import { useSidebar } from "@/hooks/use-sidebar";
import { transitions } from "@/lib/motion";
import { SidebarItem } from "./sidebar-item";

export function Sidebar() {
  const pathname = usePathname();
  const { collapsed, toggle } = useSidebar();
  const { t } = useLanguage();
  const activeIndex = navigation.findIndex((item) => item.href === pathname);
  const toggleLabel = collapsed ? t.nav.expandLabel : t.nav.collapseLabel;

  return (
    <aside id="sidebar" className="sidebar flex flex-col p-3">
      <div className="flex h-12 items-center overflow-hidden">
        <span className="grid w-12 shrink-0 place-items-center">
          <Image src="/logo.png" alt="" width={34} height={34} loading="eager" />
        </span>
        <span className="sidebar-label text-lg font-semibold tracking-tight">{site.name}</span>
      </div>

      <nav aria-label={t.nav.label} className="mt-5">
        <ul className="relative">
          {activeIndex >= 0 && (
            <motion.li
              aria-hidden="true"
              role="presentation"
              data-active-pill=""
              className="absolute inset-x-0 top-0 h-(--sidebar-item-height) rounded-control border border-line bg-raised"
              initial={false}
              animate={{ y: `${activeIndex * 100}%` }}
              transition={transitions.activePill}
            />
          )}
          {navigation.map((item, index) => (
            <SidebarItem
              key={item.href}
              item={item}
              label={t.nav[item.id]}
              active={index === activeIndex}
              collapsed={collapsed}
            />
          ))}
        </ul>
      </nav>

      <Tooltip content={toggleLabel} disabled={!collapsed} className="mt-5">
        <button
          type="button"
          aria-label={toggleLabel}
          aria-expanded={!collapsed}
          aria-controls="sidebar"
          aria-keyshortcuts="Control+B Meta+B"
          onClick={toggle}
          className="interactive flex h-(--sidebar-item-height) w-full items-center overflow-hidden rounded-control text-sm font-medium text-muted hover:bg-surface-hover hover:text-ink active:scale-[0.98]"
        >
          <span className="grid w-12 shrink-0 place-items-center">
            <Icon name="sidebar" tone="inherit" className="rtl:-scale-x-100" />
          </span>
          <span className="sidebar-label">{t.nav.collapse}</span>
        </button>
      </Tooltip>
    </aside>
  );
}
