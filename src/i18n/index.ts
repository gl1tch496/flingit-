import { ar } from "./ar";
import { en, type Messages } from "./en";

export type { Messages };

export const messages = { en, ar };

/** Matches `Language` in `src-tauri/src/settings.rs`. */
export type Language = keyof typeof messages;

/** Each language in its own words, so people find theirs. */
export const languages = [
  { value: "en", label: "English" },
  { value: "ar", label: "العربية" },
] as const satisfies readonly { value: Language; label: string }[];

export const directionOf = (language: Language) => (language === "ar" ? "rtl" : "ltr");

export const LANGUAGE_STORAGE_KEY = "flingit:language";

/**
 * Runs in <head> before the first paint. Uses the saved language, or the one
 * of the system. CSS hides Arabic pages until React has replaced the English
 * text of the static files.
 */
export const languageInitScript = `(function(){var l;try{l=localStorage.getItem("${LANGUAGE_STORAGE_KEY}")}catch{}if(l!=="en"&&l!=="ar")l=/^ar/i.test(navigator.language)?"ar":"en";var d=document.documentElement;d.lang=l;d.dir=l==="ar"?"rtl":"ltr"})()`;

/** Turns an error from Rust into a sentence. */
export function describeError(reason: unknown, t: Messages): string {
  if (typeof reason === "object" && reason !== null && "code" in reason) {
    const { code } = reason;
    if (typeof code === "string" && code in t.errors) {
      const detail = "detail" in reason && reason.detail ? ` (${String(reason.detail)})` : "";
      return t.errors[code as keyof Messages["errors"]] + detail;
    }
  }
  return `${t.errors.unknown} (${String(reason)})`;
}
