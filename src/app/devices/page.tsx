"use client";

import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { phoneName } from "@/components/transfer/link-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { useTransfers } from "@/hooks/use-transfers";

export default function DevicesPage() {
  const { phones } = useTransfers();

  return (
    <>
      <PageHeader title="Devices" description="Phones that opened your current link." />

      {phones.length > 0 ? (
        <ul className="mt-7 flex flex-col gap-2">
          {phones.map((phone) => (
            <li
              key={phone.address}
              className="flex h-14 items-center gap-3 rounded-control border border-line bg-surface px-4 text-sm"
            >
              <Icon name="phone" tone="brand" />
              <span className="flex-1 font-medium">{phoneName(phone)}</span>
              <span className="text-muted tabular-nums">{phone.address}</span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon="phone"
          title="No phones connected"
          description="Show a QR code from Receive or Send, then scan it with an iPhone or Android phone."
          showPlatforms
        />
      )}
    </>
  );
}
