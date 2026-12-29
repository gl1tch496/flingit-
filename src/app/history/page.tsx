"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { FileRow } from "@/components/transfer/file-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useTransfers } from "@/hooks/use-transfers";
import { formatDate, formatSize } from "@/lib/format";
import { listFiles, openFolder } from "@/lib/tauri";
import type { MediaFile } from "@/types/transfer";

export default function HistoryPage() {
  const { fileCount } = useTransfers();
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Reads the folder again whenever another file arrives.
  useEffect(() => {
    let current = true;
    listFiles()
      .then((result) => current && setFiles(result))
      .catch((reason: unknown) => current && setError(String(reason)));
    return () => {
      current = false;
    };
  }, [fileCount]);

  return (
    <>
      <PageHeader title="History" description="Photos and videos in your save folder." />

      {files && files.length > 0 && (
        <>
          <ul className="mt-7 flex flex-col gap-2">
            {files.map((file) => (
              <FileRow
                key={`${file.folder}/${file.name}`}
                name={file.name}
                detail={[formatSize(file.size), file.folder, formatDate(file.receivedAt)]
                  .filter(Boolean)
                  .join(", ")}
                done
              />
            ))}
          </ul>
          <Button
            icon="folder"
            className="my-6 self-start"
            onClick={() => openFolder().catch((reason: unknown) => setError(String(reason)))}
          >
            Open folder
          </Button>
        </>
      )}

      {files?.length === 0 && (
        <EmptyState
          icon="history"
          title="Nothing received yet"
          description="Photos and videos you receive will be listed here."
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
