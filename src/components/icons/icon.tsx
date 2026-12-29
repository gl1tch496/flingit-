import {
  Clock,
  CloseCircle,
  DirectboxReceive,
  DirectboxSend,
  FolderOpen,
  Gallery,
  Mobile,
  ScanBarcode,
  Setting2,
  SidebarLeft,
  TickCircle,
  VideoSquare,
  type Icon as IconsaxIcon,
} from "iconsax-reactjs";
import { cn } from "@/lib/cn";
import { brandGradient } from "./gradient-defs";

interface IconDefinition {
  component: IconsaxIcon;
  /** Moves a Linear drawing that the package places off the 24x24 grid. */
  linearOffset?: readonly [x: number, y: number];
}

const icons = {
  receive: { component: DirectboxReceive },
  send: { component: DirectboxSend },
  history: { component: Clock },
  phone: { component: Mobile, linearOffset: [3, 1] },
  settings: { component: Setting2 },
  sidebar: { component: SidebarLeft },
  scan: { component: ScanBarcode },
  stop: { component: CloseCircle },
  folder: { component: FolderOpen },
  photo: { component: Gallery },
  video: { component: VideoSquare },
  done: { component: TickCircle },
} satisfies Record<string, IconDefinition>;

export type IconName = keyof typeof icons;
export type IconTone = "muted" | "default" | "brand" | "inherit";

export interface IconProps {
  name: IconName;
  size?: number;
  /**
   * "brand" is the active look: the Bold variant with the brand gradient.
   * "inherit" takes the text color of a button.
   */
  tone?: IconTone;
  /** Uses the filled Bold drawing without the gradient. */
  solid?: boolean;
  /** Text for screen readers. Leave it out when nearby text says the same. */
  label?: string;
  className?: string;
}

const toneClass: Record<IconTone, string | undefined> = {
  muted: "text-muted",
  default: "text-ink",
  brand: undefined,
  inherit: undefined,
};

const toGridPercent = (units: number) => `${(units / 24) * 100}%`;

export function Icon({ name, size = 22, tone = "muted", solid = false, label, className }: IconProps) {
  const { component: Component, linearOffset }: IconDefinition = icons[name];
  const isBrand = tone === "brand";
  const isBold = isBrand || solid;

  return (
    <Component
      size={size}
      variant={isBold ? "Bold" : "Linear"}
      color={isBrand ? brandGradient : "currentColor"}
      className={cn("shrink-0 overflow-visible", toneClass[tone], className)}
      style={
        !isBold && linearOffset
          ? { transform: `translate(${linearOffset.map(toGridPercent).join(", ")})` }
          : undefined
      }
      focusable="false"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  );
}
