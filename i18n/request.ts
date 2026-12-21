import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { routing } from "./routing";

/** Sprache aus der Adresse statt aus den Headern: so bleiben alle Seiten statisch, auch beim Neuaufbau nach dem Speichern. */
export default getRequestConfig(async ({ locale: gewuenscht }) => {
  const locale = gewuenscht ?? (await rootParams.locale());
  if (!hasLocale(routing.locales, locale)) notFound();
  return {
    locale,
    timeZone: "Europe/Zurich",
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
