import { GB, SA } from "country-flag-icons/react/3x2";
import type { Language } from "@/i18n";

/** The country whose flag stands for each language. */
const flags = { en: GB, ar: SA } satisfies Record<Language, typeof GB>;

/** Decoration only. The name of the language always stands next to it. */
export function Flag({ language }: { language: Language }) {
  const Drawing = flags[language];
  return (
    <span
      aria-hidden="true"
      className="h-3.5 w-5.25 shrink-0 overflow-hidden rounded-[3px] ring-1 ring-line-strong"
    >
      <Drawing className="block size-full" />
    </span>
  );
}
