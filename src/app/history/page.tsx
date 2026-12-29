"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { PhotoRow } from "@/components/transfer/photo-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useTransfers } from "@/hooks/use-transfers";
import { formatDate, formatSize } from "@/lib/format";
import { listPhotos, openPhotoFolder } from "@/lib/tauri";
import type { Photo } from "@/types/transfer";

export default function HistoryPage() {
  const { photoCount } = useTransfers();
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Reads the folder again whenever another photo arrives.
  useEffect(() => {
    let current = true;
    listPhotos()
      .then((result) => current && setPhotos(result))
      .catch((reason: unknown) => current && setError(String(reason)));
    return () => {
      current = false;
    };
  }, [photoCount]);

  return (
    <>
      <PageHeader title="History" description="Photos in your Flingit folder." />

      {photos && photos.length > 0 && (
        <>
          <ul className="mt-7 flex flex-col gap-2">
            {photos.map((photo) => (
              <PhotoRow
                key={photo.name}
                name={photo.name}
                detail={`${formatSize(photo.size)}, ${formatDate(photo.receivedAt)}`}
                done
              />
            ))}
          </ul>
          <Button
            icon="folder"
            className="my-6 self-start"
            onClick={() => openPhotoFolder().catch((reason: unknown) => setError(String(reason)))}
          >
            Open folder
          </Button>
        </>
      )}

      {photos?.length === 0 && (
        <EmptyState
          icon="history"
          title="Nothing received yet"
          description="Photos you receive will be listed here."
        />
      )}

      {error && (
        <p role="alert" className="mt-7 text-sm text-ink">
          {error}
        </p>
      )}
    </>
  );
}
