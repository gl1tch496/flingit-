"use client";

import { PageHeader } from "@/components/layout/page-header";
import { LinkPanel, phoneStatus } from "@/components/transfer/link-panel";
import { PhotoRow } from "@/components/transfer/photo-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Message } from "@/components/ui/message";
import { useAction } from "@/hooks/use-action";
import { useTransfers } from "@/hooks/use-transfers";
import { formatSize } from "@/lib/format";
import { closeLink, openLink, openPhotoFolder } from "@/lib/tauri";

export default function ReceivePage() {
  const { link, phones, incoming, photos, photoCount } = useTransfers();
  const { busy, message, run } = useAction();

  let status = phoneStatus(phones);
  if (photoCount > 0) status = `${photoCount} ${photoCount === 1 ? "photo" : "photos"} received`;
  if (incoming.length > 0) status = "Receiving photos";

  const rows = [
    ...incoming.map((photo) => (
      <PhotoRow
        key={photo.id}
        name={photo.name}
        detail={`${formatSize(photo.received)} of ${formatSize(photo.total)}`}
        progress={photo.total > 0 ? photo.received / photo.total : 0}
      />
    )),
    ...photos.map((photo) => (
      <PhotoRow key={photo.name} name={photo.name} detail={formatSize(photo.size)} done />
    )),
  ];

  return (
    <>
      <PageHeader title="Receive" description="Bring photos from your phone to this computer." />

      {link ? (
        <LinkPanel
          link={link}
          phones={phones}
          status={status}
          rows={rows}
          lastStep="Open the link and choose your photos."
        >
          <Button icon="folder" onClick={() => run(openPhotoFolder)}>
            Open folder
          </Button>
          <Button variant="secondary" icon="stop" onClick={() => run(closeLink)}>
            Stop
          </Button>
        </LinkPanel>
      ) : (
        <EmptyState
          icon="receive"
          title="Ready for your photos"
          description="Show a code, scan it with your iPhone or Android phone, and send photos over your Wi-Fi."
        >
          <Button
            icon="scan"
            className="mt-7 short:mt-5"
            disabled={busy}
            onClick={() => run(openLink)}
          >
            Show QR code
          </Button>
        </EmptyState>
      )}

      <Message>{message}</Message>
    </>
  );
}
