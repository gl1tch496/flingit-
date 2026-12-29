"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { platformLabels } from "@/config/site";
import { useLanguage } from "@/hooks/use-language";
import type { Messages } from "@/i18n";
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

export const phoneName = (phone: Phone, t: Messages) =>
  phone.platform ? platformLabels[phone.platform] : t.link.otherDevice;

/** What to say before any file has moved. */
export const phoneStatus = (phones: Phone[], t: Messages) =>
  phones.length > 0 ? t.link.linked(phones.map((phone) => phoneName(phone, t))) : t.link.waiting;

/** The QR code next to the live list. Used by Receive and Send. */
export function LinkPanel({ link, phones, status, rows, lastStep, children }: LinkPanelProps) {
  const { t } = useLanguage();
  const steps = [t.link.stepWifi, t.link.stepScan, lastStep];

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
            <p className="mt-3 text-xs text-muted">{t.link.firewall}</p>
          </>
        )}

        <div className="mt-auto flex gap-3 pt-4">{children}</div>
      </div>
    </section>
  );
}
