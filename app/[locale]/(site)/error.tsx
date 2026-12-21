"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useWhatsAppNummer } from "@/components/shell/KontaktKontext";
import { LookAbgleich } from "@/components/shell/LookAbgleich";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { Ausstellung } from "@/components/zustand/Ausstellung";
import { Link, usePathname } from "@/i18n/navigation";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

/** Fehler beim Aufbau einer Seite. Kopf- und Fusszeile bleiben stehen, nur der Inhalt wird ersetzt. */
export default function Fehler({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("huelle.fehler");
  const h = useTranslations("huelle");
  const wa = useWhatsAppNummer();
  const seite = usePathname();
  const code = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : "";
  useEffect(() => console.error(error), [error]);
  return (
    <main id="inhalt">
      <title>{`${t("seitentitel")} · ${h("atelierTuerkis")}`}</title>
      <LookAbgleich />
      <Ausstellung
        bild="glas"
        etikett={{ von: t("etikett.von"), werk: t("etikett.werk"), zeilen: [t("etikett.technik", { jahr: String(new Date().getFullYear()) }), t("etikett.masse")] }}
        kopf={t("kopf")}
        titel={t.rich("titel", rich)}
        text={t("text")}
        aktionen={
          <>
            <button className="btn btn-tq" type="button" onClick={retry}>
              <Ico n="wiederholen" s={14} />
              <span>{t("nochmal")}</span>
            </button>
            <Link className="tl" href="/">
              <span>{t("start")}</span>
              <Ico n="pfeil" s={14} />
              <Scrib />
            </Link>
            {wa && (
              <a className="tl" href={buildWhatsAppUrl(wa, t("waNachricht", { seite, code: code || "–" }))} target="_blank" rel="noopener">
                <Ico n="whatsapp" s={14} />
                <span>{t("melden")}</span>
              </a>
            )}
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
  );
}
