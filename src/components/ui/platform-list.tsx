import { Icon } from "@/components/icons";
import { platformLabels } from "@/config/site";

/** iPhone and Android side by side, always with equal weight. */
export function PlatformList() {
  return (
    <ul className="mt-7 flex gap-3 short:mt-5">
      {Object.entries(platformLabels).map(([platform, label]) => (
        <li
          key={platform}
          className="flex h-10 w-32 items-center justify-center gap-2 rounded-control border border-line bg-surface text-sm font-medium"
        >
          <Icon name="phone" size={18} />
          {label}
        </li>
      ))}
    </ul>
  );
}
