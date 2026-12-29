"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { FileRow } from "@/components/transfer/file-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useLanguage } from "@/hooks/use-language";
import { useTransfers } from "@/hooks/use-transfers";
import { describeError } from "@/i18n";
import { formatDate, formatSize, joinDetails } from "@/lib/format";
import { listFiles, openFolder } from "@/lib/tauri";
import type { MediaFile } from "@/types/transfer";

export default function HistoryPage() {
  const { fileCount } = useTransfers();
  const { language, t } = useLanguage();
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  // Reads the folder again whenever another file arrives.
  useEffect(() => {
    let current = true;
    listFiles()
      .then((result) => current && setFiles(result))
      .catch((reason: unknown) => current && setError(reason));
    return () => {
      current = false;
    };
  }, [fileCount]);

  return (
    <>
      <PageHeader title={t.nav.history} description={t.history.description} />

      {files && files.length > 0 && (
        <>
          <ul className="mt-7 flex flex-col gap-2">
            {files.map((file, index) => (
              <FileRow
                key={`${file.folder}/${file.name}`}
                index={index}
                name={file.name}
                detail={joinDetails(
                  [
                    formatSize(file.size, language),
                    file.folder,
                    formatDate(file.receivedAt, language),
                  ],
                  language,
                )}
                done
              />
            ))}
          </ul>
          <Button
            icon="folder"
            className="my-6 self-start"
            onClick={() => openFolder().catch((reason: unknown) => setError(reason))}
          >
            {t.common.openFolder}
          </Button>
        </>
      )}

      {files?.length === 0 && (
        <EmptyState
          icon="history"
          title={t.history.emptyTitle}
          description={t.history.emptyText}
        />
      )}

      {error !== null && (
        <p role="alert" className="mt-7 text-sm text-ink">
          {describeError(error, t)}
        </p>
      )}
    </>
  );
}
