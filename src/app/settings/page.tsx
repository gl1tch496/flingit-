"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Flag } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Choice } from "@/components/ui/choice";
import { Message } from "@/components/ui/message";
import { Toggle } from "@/components/ui/toggle";
import { useAction } from "@/hooks/use-action";
import { setLanguage, useLanguage } from "@/hooks/use-language";
import { describeError, languages } from "@/i18n";
import { chooseFolder, getAppInfo, getSettings, resetFolder, saveOptions } from "@/lib/tauri";
import type { AppInfo } from "@/types/app";
import type { Options, Settings } from "@/types/settings";

const CLOSE_AFTER_MINUTES = [10, 30, 60, 0];

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [info, setInfo] = useState<AppInfo | null>(null);
  const [problem, setProblem] = useState<unknown>(null);
  const { busy, message, run } = useAction();
  const { language, t } = useLanguage();

  useEffect(() => {
    let current = true;
    Promise.all([getSettings(), getAppInfo()])
      .then(([nextSettings, nextInfo]) => {
        if (!current) return;
        setSettings(nextSettings);
        setInfo(nextInfo);
      })
      .catch((reason: unknown) => current && setProblem(reason));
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
      <PageHeader title={t.nav.settings} description={t.settings.description} />

      <div className="mt-7 flex flex-col gap-4 pb-6">
        <Section title={t.settings.general}>
          <Row label={t.settings.language} description={t.settings.languageText}>
            <Choice
              label={t.settings.language}
              value={language}
              options={languages.map((option) => ({
                ...option,
                icon: <Flag language={option.value} />,
              }))}
              onValueChange={setLanguage}
            />
          </Row>
        </Section>

        {settings && (
          <>
            <Section title={t.settings.receivedFiles}>
              <Row label={t.settings.saveTo} description={settings.folder} selectable>
                {settings.customFolder && (
                  <Button variant="secondary" disabled={busy} onClick={() => apply(resetFolder)}>
                    {t.settings.reset}
                  </Button>
                )}
                <Button
                  variant="secondary"
                  icon="folder"
                  disabled={busy}
                  onClick={() => apply(() => chooseFolder(t.settings.dialogTitle))}
                >
                  {t.settings.change}
                </Button>
              </Row>
              <Row label={t.settings.organize} description={t.settings.organizeText}>
                <Choice
                  label={t.settings.organize}
                  value={settings.organize}
                  options={[
                    { value: "off", label: t.settings.organizeOff },
                    { value: "day", label: t.settings.organizeDay },
                    { value: "phone", label: t.settings.organizePhone },
                  ]}
                  onValueChange={(organize) => change({ organize })}
                />
              </Row>
              <Row label={t.settings.skip} description={t.settings.skipText}>
                <Toggle
                  label={t.settings.skip}
                  checked={settings.skipDuplicates}
                  onCheckedChange={(skipDuplicates) => change({ skipDuplicates })}
                />
              </Row>
              <Row label={t.settings.keepDate} description={t.settings.keepDateText}>
                <Toggle
                  label={t.settings.keepDate}
                  checked={settings.keepDates}
                  onCheckedChange={(keepDates) => change({ keepDates })}
                />
              </Row>
            </Section>

            <Section title={t.settings.link}>
              <Row label={t.settings.close} description={t.settings.closeText}>
                <Choice
                  label={t.settings.close}
                  value={settings.closeAfterMinutes}
                  options={CLOSE_AFTER_MINUTES.map((minutes) => ({
                    value: minutes,
                    label: minutes === 0 ? t.settings.never : t.settings.minutes(minutes),
                  }))}
                  onValueChange={(closeAfterMinutes) => change({ closeAfterMinutes })}
                />
              </Row>
            </Section>

            {info && (
              <p className="text-center text-xs text-muted">
                {info.name} {info.version}
              </p>
            )}
          </>
        )}
      </div>

      <Message>{message ?? (problem === null ? null : describeError(problem, t))}</Message>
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
          dir={selectable ? "auto" : undefined}
          className={
            selectable
              ? "mt-0.5 truncate text-xs text-muted select-text rtl:text-right"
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
