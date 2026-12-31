"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Blatt, BlattText } from "@/components/atelier/Blatt";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";

/** Kurzfassung steht auf der Seite, der Knopf öffnet die ganze Geschichte des Ateliers. */
export function AtelierGeschichte({ wa }: { wa: string }) {
  const t = useTranslations("atelier");
  const [offen, setOffen] = useState(false);
  return (
    <>
      <button className="tl" type="button" onClick={() => setOffen(true)}>
        <span>{t("ganzeGeschichteLesen")}</span>
        <Ico n="pfeil" s={14} />
      </button>
      {offen && (
        <Blatt titel={t("geschichte")} wa={wa} onZu={() => setOffen(false)} bild={<Bild k="at_regal" sofort sizes="(max-width: 900px) 100vw, 480px" />}>
          <span className="dc-role">
            <b>01</b>
            <i />
            {t("geschichte")}
          </span>
          <h3 className="serif dc-name">{t.rich("geschichteTitel", rich)}</h3>
          <BlattText absaetze={t.raw("geschichteText") as string[]} zitat={t("geschichteZitat")} />
        </Blatt>
      )}
    </>
  );
}
