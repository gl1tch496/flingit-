"use client";

import { PageHeader } from "@/components/layout/page-header";
import { LinkPanel, phoneStatus } from "@/components/transfer/link-panel";
import { FileRow } from "@/components/transfer/file-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { Message } from "@/components/ui/message";
import { useAction } from "@/hooks/use-action";
import { useLanguage } from "@/hooks/use-language";
import { useTransfers } from "@/hooks/use-transfers";
import { formatSize, joinDetails } from "@/lib/format";
import { closeLink, shareFiles, unshareFile } from "@/lib/tauri";

export default function SendPage() {
  const { link, phones, shared } = useTransfers();
  const { busy, message, run } = useAction();
  const { language, t } = useLanguage();
  const pickedUp = shared.filter((file) => file.pickedUp).length;

  async function chooseFiles() {
    const skipped = await shareFiles(t.send.dialogTitle, t.send.dialogFilter);
    if (skipped > 0) return t.send.skipped(skipped);
  }

  return (
    <>
      <PageHeader title={t.nav.send} description={t.send.description} />

      {link && shared.length > 0 ? (
        <LinkPanel
          link={link}
          phones={phones}
          status={
            pickedUp > 0 ? t.send.opened(pickedUp, shared.length) : phoneStatus(phones, t)
          }
          rows={shared.map((file, index) => (
            <FileRow
              key={file.id}
              index={index}
              name={file.name}
              detail={joinDetails(
                [formatSize(file.size, language), file.pickedUp ? t.send.openedOnPhone : t.send.ready],
                language,
              )}
              done={file.pickedUp}
            >
              <IconButton
                icon="stop"
                label={t.send.remove(file.name)}
                className="-me-2 size-9!"
                onClick={() => run(() => unshareFile(file.id))}
              />
            </FileRow>
          ))}
          lastStep={t.send.lastStep}
        >
          <Button icon="photo" disabled={busy} onClick={() => run(chooseFiles)}>
            {t.send.add}
          </Button>
          <Button variant="secondary" icon="stop" onClick={() => run(closeLink)}>
            {t.common.stop}
          </Button>
        </LinkPanel>
      ) : (
        <EmptyState
          icon="send"
          title={t.send.emptyTitle}
          description={t.send.emptyText}
        >
          <Button
            icon="photo"
            className="mt-7 short:mt-5"
            disabled={busy}
            onClick={() => run(chooseFiles)}
          >
            {t.send.choose}
          </Button>
        </EmptyState>
      )}

      <Message>{message}</Message>
    </>
  );
}
