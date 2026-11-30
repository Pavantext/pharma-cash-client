import { en, type Messages } from "./messages/en";
import { kn } from "./messages/kn";
import { te } from "./messages/te";

export type Locale = "en" | "kn" | "te";

export const LOCALES: readonly Locale[] = ["en", "kn", "te"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "pc.locale";

const MESSAGES: Record<Locale, Messages> = { en, kn, te };

/** BCP 47 tags for Intl formatting (dates, numbers). */
export const INTL_LOCALE: Record<Locale, string> = {
  en: "en-IN",
  kn: "kn-IN",
  te: "te-IN",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && LOCALES.includes(value as Locale);
}

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}

/** Pick a starting language from the browser when the user hasn't chosen one. */
export function guessLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const base = language.toLowerCase().split("-")[0];
    if (isLocale(base)) return base;
  }
  return DEFAULT_LOCALE;
}

/** Fill `{name}` placeholders. */
export function fmt(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export type { Messages };
