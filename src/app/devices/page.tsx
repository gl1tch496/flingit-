"use client";

import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { phoneName } from "@/components/transfer/link-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { useLanguage } from "@/hooks/use-language";
import { useTransfers } from "@/hooks/use-transfers";

export default function DevicesPage() {
  const { phones } = useTransfers();
  const { t } = useLanguage();

  return (
    <>
      <PageHeader title={t.nav.devices} description={t.devices.description} />

      {phones.length > 0 ? (
        <ul className="mt-7 flex flex-col gap-2">
          {phones.map((phone) => (
            <li
              key={phone.address}
              className="flex h-14 items-center gap-3 rounded-control border border-line bg-surface px-4 text-sm"
            >
              <Icon name="phone" tone="brand" />
              <span className="flex-1 font-medium">{phoneName(phone, t)}</span>
              <span className="text-muted tabular-nums">{phone.address}</span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon="phone"
          title={t.devices.emptyTitle}
          description={t.devices.emptyText}
        />
      )}
    </>
  );
}
