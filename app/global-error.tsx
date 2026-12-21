"use client";

import { NextIntlClientProvider, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { dmSans, fraunces } from "@/app/fonts";
import { LookAbgleich } from "@/components/shell/LookAbgleich";
import { rich } from "@/components/ui/rich";
import { Ausstellung } from "@/components/zustand/Ausstellung";
import "@/app/globals.css";

type FehlerTexte = (typeof import("@/messages/de.json"))["huelle"]["fehler"];

/**
 * Letztes Netz: Fehler im äussersten Layout. Ersetzt die ganze Seite, darum eigene <html>-Hülle
 * und ein normaler Link zur Startseite (ohne App-Router). Die Texte kommen erst im Fehlerfall:
 * Diese Datei lädt Next auf jeder Seite mit, die ganzen Texte wären sonst immer dabei.
 */
export default function GlobalerFehler({ error, retry }: { error: unknown; retry: () => void }) {
  const [texte, setTexte] = useState<FehlerTexte | null>(null);
  useEffect(() => console.error(error), [error]);
  useEffect(() => {
    import("@/messages/de.json").then((m) => setTexte(m.default.huelle.fehler)).catch(() => undefined);
  }, []);
  return (
    <html lang="de-CH" className={`${dmSans.variable} ${fraunces.variable}`}>
      <body>
        {texte && (
          <NextIntlClientProvider locale="de" timeZone="Europe/Zurich" messages={{ huelle: { fehler: texte } }}>
            <Inhalt error={error} retry={retry} />
          </NextIntlClientProvider>
        )}
      </body>
    </html>
  );
}

function Inhalt({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("huelle.fehler");
  const code = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : "";
  return (
    <div className="page">
      <LookAbgleich />
      <main id="inhalt">
        <title>{t("seitentitel")}</title>
        <Ausstellung
          bild="glas"
          etikett={{ von: t("etikett.von"), werk: t("etikett.werk"), zeilen: [t("etikett.technik", { jahr: String(new Date().getFullYear()) }), t("etikett.masse")] }}
          kopf={t("kopf")}
          titel={t.rich("titel", rich)}
          text={t("text")}
          aktionen={
            <>
              <button className="btn btn-tq" type="button" onClick={retry}>
                <span>{t("nochmal")}</span>
              </button>
              {/* Bewusst ein ganzer Neuaufbau statt App-Navigation: das äussere Layout ist ja gerade ausgefallen. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a className="tl" href="/">
                <span>{t("start")}</span>
              </a>
            </>
          }
          fuss={
            code ? (
              <p className="zs-code">
                {t("code")}
                <code>{code}</code>
              </p>
            ) : undefined
          }
        />
      </main>
    </div>
  );
}
