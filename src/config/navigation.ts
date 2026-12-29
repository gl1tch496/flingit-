import type { IconName } from "@/components/icons";
import type { Messages } from "@/i18n";

export interface NavigationItem {
  href: string;
  /** The key of its name in the translations. */
  id: keyof Messages["nav"];
  icon: IconName;
}

export const navigation: readonly NavigationItem[] = [
  { href: "/", id: "receive", icon: "receive" },
  { href: "/send", id: "send", icon: "send" },
  { href: "/history", id: "history", icon: "history" },
  { href: "/devices", id: "devices", icon: "phone" },
  { href: "/settings", id: "settings", icon: "settings" },
];

export const SIDEBAR_STORAGE_KEY = "flingit:sidebar";
export const SIDEBAR_COLLAPSED = "collapsed";

/**
 * Runs in <head> before the first paint, so a collapsed sidebar never flashes
 * open. CSS reads the attribute, so the layout does not wait for React.
 */
export const sidebarInitScript = `try{if(localStorage.getItem("${SIDEBAR_STORAGE_KEY}")==="${SIDEBAR_COLLAPSED}")document.documentElement.dataset.sidebar="${SIDEBAR_COLLAPSED}"}catch{}`;
