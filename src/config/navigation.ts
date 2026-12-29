import type { IconName } from "@/components/icons";

export interface NavigationItem {
  href: string;
  label: string;
  icon: IconName;
}

export const navigation: readonly NavigationItem[] = [
  { href: "/", label: "Receive", icon: "receive" },
  { href: "/send", label: "Send", icon: "send" },
  { href: "/history", label: "History", icon: "history" },
  { href: "/devices", label: "Devices", icon: "phone" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

export const SIDEBAR_STORAGE_KEY = "flingit:sidebar";
export const SIDEBAR_COLLAPSED = "collapsed";

/**
 * Runs in <head> before the first paint, so a collapsed sidebar never flashes
 * open. CSS reads the attribute, so the layout does not wait for React.
 */
export const sidebarInitScript = `try{if(localStorage.getItem("${SIDEBAR_STORAGE_KEY}")==="${SIDEBAR_COLLAPSED}")document.documentElement.dataset.sidebar="${SIDEBAR_COLLAPSED}"}catch{}`;
