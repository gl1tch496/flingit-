import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { PlatformList } from "./platform-list";

interface EmptyStateProps {
  icon: IconName;
  title: string;
  description: string;
  /** Shows iPhone and Android side by side, always with equal weight. */
  showPlatforms?: boolean;
  children?: ReactNode;
}

export function EmptyState({ icon, title, description, showPlatforms, children }: EmptyStateProps) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center py-6 text-center short:py-3">
      <div className="rounded-art bg-(image:--brand-mesh) p-3 short:p-2">
        <div className="grid size-24 short:size-16 place-items-center rounded-card bg-surface">
          <Icon name={icon} tone="brand" size={44} />
        </div>
      </div>

      <h2 className="mt-8 text-2xl short:mt-4 font-semibold tracking-tight text-balance">{title}</h2>
      <p className="mt-2.5 max-w-md short:mt-1.5 leading-relaxed text-balance text-muted">{description}</p>

      {showPlatforms && <PlatformList />}

      {children}
    </section>
  );
}
