"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Choice } from "@/components/ui/choice";
import { Message } from "@/components/ui/message";
import { Toggle } from "@/components/ui/toggle";
import { useAction } from "@/hooks/use-action";
import { chooseFolder, getAppInfo, getSettings, resetFolder, saveOptions } from "@/lib/tauri";
import type { AppInfo } from "@/types/app";
import type { Options, Settings } from "@/types/settings";

const organizeOptions = [
  { value: "off", label: "Off" },
  { value: "day", label: "By day" },
  { value: "phone", label: "By phone" },
] as const;

const closeOptions = [
  { value: 10, label: "10 min" },
  { value: 30, label: "30 min" },
  { value: 60, label: "1 hour" },
  { value: 0, label: "Never" },
] as const;

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [info, setInfo] = useState<AppInfo | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const { busy, message, run } = useAction();

  useEffect(() => {
    let current = true;
    Promise.all([getSettings(), getAppInfo()])
      .then(([nextSettings, nextInfo]) => {
        if (!current) return;
        setSettings(nextSettings);
        setInfo(nextInfo);
        if (!nextSettings) setProblem("Open the Flingit desktop app to change settings.");
      })
      .catch((reason: unknown) => current && setProblem(String(reason)));
    return () => {
      current = false;
    };
  }, []);

  const apply = (action: () => Promise<Settings>) =>
    run(async () => {
      setSettings(await action());
    });

  function change(options: Partial<Options>) {
    if (!settings) return;
    const { organize, skipDuplicates, keepDates, closeAfterMinutes } = settings;
    void apply(() =>
      saveOptions({ organize, skipDuplicates, keepDates, closeAfterMinutes, ...options }),
    );
  }

  return (
    <>
      <PageHeader title="Settings" description="Changes are saved right away." />

      {settings && (
        <div className="mt-7 flex flex-col gap-4 pb-6">
          <Section title="Received files">
            <Row label="Save to" description={settings.folder} selectable>
              {settings.customFolder && (
                <Button variant="secondary" disabled={busy} onClick={() => apply(resetFolder)}>
                  Reset
                </Button>
              )}
              <Button
                variant="secondary"
                icon="folder"
                disabled={busy}
                onClick={() => apply(chooseFolder)}
              >
                Change
              </Button>
            </Row>
            <Row label="Sort into folders" description="Makes a folder for each day or each kind of phone.">
              <Choice
                label="Sort into folders"
                value={settings.organize}
                options={organizeOptions}
                onValueChange={(organize) => change({ organize })}
              />
            </Row>
            <Row
              label="Skip files you already have"
              description="Compares every byte with files of the same name, so nothing is lost."
            >
              <Toggle
                label="Skip files you already have"
                checked={settings.skipDuplicates}
                onCheckedChange={(skipDuplicates) => change({ skipDuplicates })}
              />
            </Row>
            <Row
              label="Keep the original date"
              description="Uses the date your phone gives, so files sort by when they were made."
            >
              <Toggle
                label="Keep the original date"
                checked={settings.keepDates}
                onCheckedChange={(keepDates) => change({ keepDates })}
              />
            </Row>
          </Section>

          <Section title="Link">
            <Row label="Close when unused" description="Ends a forgotten QR code. Running transfers are never cut.">
              <Choice
                label="Close when unused"
                value={settings.closeAfterMinutes}
                options={closeOptions}
                onValueChange={(closeAfterMinutes) => change({ closeAfterMinutes })}
              />
            </Row>
          </Section>

          {info && (
            <p className="text-center text-xs text-muted">
              {info.name} {info.version}
            </p>
          )}
        </div>
      )}

      <Message>{message ?? problem}</Message>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2.5 text-sm font-semibold text-muted">{title}</h2>
      <Card className="divide-y divide-line py-1">{children}</Card>
    </section>
  );
}

interface RowProps {
  label: string;
  description: string;
  selectable?: boolean;
  children: ReactNode;
}

function Row({ label, description, selectable, children }: RowProps) {
  return (
    <div className="flex min-h-18 items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p
          className={
            selectable
              ? "mt-0.5 truncate text-xs text-muted select-text"
              : "mt-0.5 text-xs text-pretty text-muted"
          }
        >
          {description}
        </p>
      </div>
      {children}
    </div>
  );
}
