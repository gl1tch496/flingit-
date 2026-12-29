"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { platformLabels } from "@/config/site";
import type { Phone, TransferLink } from "@/types/transfer";
import { QrCode } from "./qr-code";

interface LinkPanelProps {
  link: TransferLink;
  phones: Phone[];
  status: string;
  /** Rows to show. The steps are shown while there are none. */
  rows: ReactNode[];
  lastStep: string;
  /** Buttons below the list. */
  children: ReactNode;
}

export const phoneName = (phone: Phone) =>
  phone.platform ? platformLabels[phone.platform] : "Other device";

/** What to say before any photo has moved. */
export const phoneStatus = (phones: Phone[]) =>
  phones.length > 0 ? `${phones.map(phoneName).join(" and ")} linked` : "Waiting for a phone";

/** The QR code next to the live list. Used by Receive and Send. */
export function LinkPanel({ link, phones, status, rows, lastStep, children }: LinkPanelProps) {
  const steps = [
    "Connect your phone to the same Wi-Fi as this computer.",
    "Scan the code with the camera on your iPhone or Android phone.",
    lastStep,
  ];

  return (
    <section className="flex flex-1 items-center justify-center gap-10 py-6 short:gap-8 short:py-3">
      <QrCode rows={link.qr} />

      <div className="flex h-72 min-w-0 flex-1 flex-col short:h-64">
        <h2 role="status" className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
          <Icon name="phone" tone={phones.length > 0 ? "brand" : "muted"} />
          {status}
        </h2>

        {rows.length > 0 ? (
          <ul className="mt-4 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto [scrollbar-width:thin]">
            {rows}
          </ul>
        ) : (
          <>
            <ol className="mt-4 flex flex-col gap-2 text-sm text-muted">
              {steps.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="font-semibold text-ink tabular-nums">{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-muted">
              If the page does not open, allow Flingit in your firewall.
            </p>
          </>
        )}

        <div className="mt-auto flex gap-3 pt-4">{children}</div>
      </div>
    </section>
  );
}
