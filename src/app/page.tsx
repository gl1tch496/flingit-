"use client";

import { PageHeader } from "@/components/layout/page-header";
import { LinkPanel, phoneStatus } from "@/components/transfer/link-panel";
import { FileRow } from "@/components/transfer/file-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Message } from "@/components/ui/message";
import { useAction } from "@/hooks/use-action";
import { useLanguage } from "@/hooks/use-language";
import { useTransfers } from "@/hooks/use-transfers";
import { formatSize, joinDetails } from "@/lib/format";
import { closeLink, openLink, openFolder } from "@/lib/tauri";

export default function ReceivePage() {
  const { link, phones, incoming, files, fileCount } = useTransfers();
  const { busy, message, run } = useAction();
  const { language, t } = useLanguage();
  const size = (bytes: number) => formatSize(bytes, language);

  let status = phoneStatus(phones, t);
  if (fileCount > 0) status = t.receive.received(fileCount);
  if (incoming.length > 0) status = t.receive.receiving;

  const rows = [
    ...incoming.map((file, index) => (
      <FileRow
        key={file.id}
        index={index}
        name={file.name}
        detail={t.receive.progress(size(file.received), size(file.total), size(file.speed))}
        progress={file.total > 0 ? file.received / file.total : 0}
      />
    )),
    ...files.map((file, index) => (
      <FileRow
        key={`${file.folder}/${file.name}`}
        index={incoming.length + index}
        name={file.name}
        detail={joinDetails([size(file.size), file.folder], language)}
        done
      />
    )),
  ];

  return (
    <>
      <PageHeader title={t.nav.receive} description={t.receive.description} />

      {link ? (
        <LinkPanel
          link={link}
          phones={phones}
          status={status}
          rows={rows}
          lastStep={t.receive.lastStep}
        >
          <Button icon="folder" onClick={() => run(openFolder)}>
            {t.common.openFolder}
          </Button>
          <Button variant="secondary" icon="stop" onClick={() => run(closeLink)}>
            {t.common.stop}
          </Button>
        </LinkPanel>
      ) : (
        <EmptyState
          icon="receive"
          title={t.receive.emptyTitle}
          description={t.receive.emptyText}
        >
          <Button
            icon="scan"
            className="mt-7 short:mt-5"
            disabled={busy}
            onClick={() => run(openLink)}
          >
            {t.receive.showCode}
          </Button>
        </EmptyState>
      )}

      <Message>{message}</Message>
    </>
  );
}
