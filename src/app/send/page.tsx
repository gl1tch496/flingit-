"use client";

import { PageHeader } from "@/components/layout/page-header";
import { LinkPanel, phoneStatus } from "@/components/transfer/link-panel";
import { PhotoRow } from "@/components/transfer/photo-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { Message } from "@/components/ui/message";
import { useAction } from "@/hooks/use-action";
import { useTransfers } from "@/hooks/use-transfers";
import { formatSize } from "@/lib/format";
import { closeLink, sharePhotos, unsharePhoto } from "@/lib/tauri";

async function choosePhotos(): Promise<string | void> {
  const skipped = await sharePhotos();
  if (skipped > 0) {
    return `${skipped} ${skipped === 1 ? "file was" : "files were"} skipped. Flingit sends HEIC, JPEG, PNG, WebP and DNG photos up to 256 MB.`;
  }
}

export default function SendPage() {
  const { link, phones, shared } = useTransfers();
  const { busy, message, run } = useAction();
  const pickedUp = shared.filter((photo) => photo.pickedUp).length;

  return (
    <>
      <PageHeader title="Send" description="Bring photos from this computer to your phone." />

      {link && shared.length > 0 ? (
        <LinkPanel
          link={link}
          phones={phones}
          status={
            pickedUp > 0 ? `${pickedUp} of ${shared.length} opened on phone` : phoneStatus(phones)
          }
          rows={shared.map((photo) => (
            <PhotoRow
              key={photo.id}
              name={photo.name}
              detail={
                photo.pickedUp
                  ? `${formatSize(photo.size)}, opened on phone`
                  : `${formatSize(photo.size)}, ready`
              }
              done={photo.pickedUp}
            >
              <IconButton
                icon="stop"
                label={`Remove ${photo.name}`}
                className="-mr-2 size-9!"
                onClick={() => run(() => unsharePhoto(photo.id))}
              />
            </PhotoRow>
          ))}
          lastStep="Open the link and save your photos."
        >
          <Button icon="photo" disabled={busy} onClick={() => run(choosePhotos)}>
            Add photos
          </Button>
          <Button variant="secondary" icon="stop" onClick={() => run(closeLink)}>
            Stop
          </Button>
        </LinkPanel>
      ) : (
        <EmptyState
          icon="send"
          title="Send photos to your phone"
          description="Choose photos, then scan the code with your iPhone or Android phone to open them there."
        >
          <Button
            icon="photo"
            className="mt-7 short:mt-5"
            disabled={busy}
            onClick={() => run(choosePhotos)}
          >
            Choose photos
          </Button>
        </EmptyState>
      )}

      <Message>{message}</Message>
    </>
  );
}
