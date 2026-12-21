import { defineRouting } from "next-intl/routing";

/**
 * Deutsch ohne Präfix (/kurse). Englisch wird mit einer Zeile aktiviert,
 * sobald messages/en.json übersetzt ist: locales: ["de", "en"].
 */
export const routing = defineRouting({
  locales: ["de"],
  defaultLocale: "de",
  localePrefix: "as-needed",
});
