"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getAppInfo } from "@/lib/tauri";
import type { AppInfo } from "@/types/app";

type Status = "loading" | "ready" | "browser" | "error";

const descriptions: Record<Status, string> = {
  loading: "Reading app details.",
  ready: "There is nothing to change yet. Settings will appear here as features arrive.",
  browser: "You are viewing Flingit in a browser. Open the desktop app to see its details.",
  error: "The app details could not be read. Restart Flingit to try again.",
};

export default function SettingsPage() {
  const [status, setStatus] = useState<Status>("loading");
  const [info, setInfo] = useState<AppInfo | null>(null);

  useEffect(() => {
    let current = true;
    getAppInfo()
      .then((result) => {
        if (!current) return;
        setInfo(result);
        setStatus(result ? "ready" : "browser");
      })
      .catch((error: unknown) => {
        console.error("get_app_info failed", error);
        if (current) setStatus("error");
      });
    return () => {
      current = false;
    };
  }, []);

  const rows = [
    { term: "App", value: info?.name },
    { term: "Version", value: info?.version },
  ];

  return (
    <>
      <PageHeader title="Settings" description="About this app." />
      <EmptyState icon="settings" title="App details" description={descriptions[status]}>
        <Card className="mt-7 w-full max-w-sm py-2 short:mt-4 short:py-1">
          <dl className="divide-y divide-line text-sm" aria-busy={status === "loading"}>
            {rows.map((row) => (
              <div key={row.term} className="flex justify-between py-3">
                <dt className="text-muted">{row.term}</dt>
                <dd className="font-medium tabular-nums select-text">{row.value ?? "–"}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </EmptyState>
    </>
  );
}
