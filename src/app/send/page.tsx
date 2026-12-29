"use client";

import { PageHeader } from "@/components/layout/page-header";
import { LinkPanel, phoneStatus } from "@/components/transfer/link-panel";
import { FileRow } from "@/components/transfer/file-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { Message } from "@/components/ui/message";
import { useAction } from "@/hooks/use-action";
import { useTransfers } from "@/hooks/use-transfers";
import { formatSize } from "@/lib/format";
import { closeLink, shareFiles, unshareFile } from "@/lib/tauri";

async function chooseFiles(): Promise<string | void> {
  const skipped = await shareFiles();
  if (skipped > 0) {
    return `${skipped} ${skipped === 1 ? "file was" : "files were"} skipped. Flingit sends photos (HEIC, JPEG, PNG, WebP, DNG) and videos (MP4, MOV, 3GP, WebM, MKV).`;
  }
}

export default function SendPage() {
  const { link, phones, shared } = useTransfers();
  const { busy, message, run } = useAction();
  const pickedUp = shared.filter((file) => file.pickedUp).length;

  return (
    <>
      <PageHeader title="Send" description="Bring photos and videos from this computer to your phone." />

      {link && shared.length > 0 ? (
        <LinkPanel
          link={link}
          phones={phones}
          status={
            pickedUp > 0 ? `${pickedUp} of ${shared.length} opened on phone` : phoneStatus(phones)
          }
          rows={shared.map((file) => (
            <FileRow
              key={file.id}
              name={file.name}
              detail={
                file.pickedUp
                  ? `${formatSize(file.size)}, opened on phone`
                  : `${formatSize(file.size)}, ready`
              }
              done={file.pickedUp}
            >
              <IconButton
                icon="stop"
                label={`Remove ${file.name}`}
                className="-mr-2 size-9!"
                onClick={() => run(() => unshareFile(file.id))}
              />
            </FileRow>
          ))}
          lastStep="Open the link and save your files."
        >
          <Button icon="photo" disabled={busy} onClick={() => run(chooseFiles)}>
            Add files
          </Button>
          <Button variant="secondary" icon="stop" onClick={() => run(closeLink)}>
            Stop
          </Button>
        </LinkPanel>
      ) : (
        <EmptyState
          icon="send"
          title="Send files to your phone"
          description="Choose photos and videos, then scan the code with your iPhone or Android phone to open them there."
        >
          <Button
            icon="photo"
            className="mt-7 short:mt-5"
            disabled={busy}
            onClick={() => run(chooseFiles)}
          >
            Choose files
          </Button>
        </EmptyState>
      )}

      <Message>{message}</Message>
    </>
  );
}
