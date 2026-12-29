"use client";

import { PageHeader } from "@/components/layout/page-header";
import { LinkPanel, phoneStatus } from "@/components/transfer/link-panel";
import { FileRow } from "@/components/transfer/file-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Message } from "@/components/ui/message";
import { useAction } from "@/hooks/use-action";
import { useTransfers } from "@/hooks/use-transfers";
import { formatSize } from "@/lib/format";
import { closeLink, openLink, openFolder } from "@/lib/tauri";

export default function ReceivePage() {
  const { link, phones, incoming, files, fileCount } = useTransfers();
  const { busy, message, run } = useAction();

  let status = phoneStatus(phones);
  if (fileCount > 0) status = `${fileCount} ${fileCount === 1 ? "file" : "files"} received`;
  if (incoming.length > 0) status = "Receiving files";

  const rows = [
    ...incoming.map((file) => (
      <FileRow
        key={file.id}
        name={file.name}
        detail={`${formatSize(file.received)} of ${formatSize(file.total)}, ${formatSize(file.speed)}/s`}
        progress={file.total > 0 ? file.received / file.total : 0}
      />
    )),
    ...files.map((file) => (
      <FileRow key={`${file.folder}/${file.name}`} name={file.name} detail={[formatSize(file.size), file.folder].filter(Boolean).join(", ")} done />
    )),
  ];

  return (
    <>
      <PageHeader title="Receive" description="Bring photos and videos from your phone to this computer." />

      {link ? (
        <LinkPanel
          link={link}
          phones={phones}
          status={status}
          rows={rows}
          lastStep="Open the link and choose your photos and videos."
        >
          <Button icon="folder" onClick={() => run(openFolder)}>
            Open folder
          </Button>
          <Button variant="secondary" icon="stop" onClick={() => run(closeLink)}>
            Stop
          </Button>
        </LinkPanel>
      ) : (
        <EmptyState
          icon="receive"
          title="Ready for your files"
          description="Show a code, scan it with your iPhone or Android phone, and send photos and videos over your Wi-Fi."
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
