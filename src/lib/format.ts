import type { Language } from "@/i18n";

const UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

/** Keeps "3 MB" in this order inside Arabic text. */
const isolate = (text: string, language: Language) =>
  language === "ar" ? `\u2066${text}\u2069` : text;

export function formatSize(bytes: number, language: Language): string {
  const power = bytes < 1 ? 0 : Math.min(Math.floor(Math.log10(bytes) / 3), UNITS.length - 1);
  const value = bytes / 1000 ** power;
  const text = `${value.toFixed(power === 0 || value >= 100 ? 0 : 1)} ${UNITS[power]}`;
  return isolate(text, language);
}

const VIDEO_NAME = /\.(mp4|mov|m4v|3gp|webm|mkv)$/i;

export const isVideo = (name: string) => VIDEO_NAME.test(name);

const locales: Record<Language, string> = { en: "en", ar: "ar-u-nu-latn" };

export function formatDate(milliseconds: number, language: Language): string {
  return new Date(milliseconds).toLocaleString(locales[language], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/** Joins details such as a size and a date. */
export const joinDetails = (parts: string[], language: Language) =>
  parts.filter(Boolean).join(language === "ar" ? "، " : ", ");
