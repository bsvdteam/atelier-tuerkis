"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Ico } from "@/components/ui/Ico";

/** Formular links, Vorschau-Spalte rechts (einklappbar). */
export function EditorRahmen({ vorschau, children }: { vorschau: ReactNode; children: ReactNode }) {
  const t = useTranslations("verwaltung.editor");
  const [schmal, setSchmal] = useState(false);
  return (
    <div className={clsx("ed", schmal && "pv-min")}>
      <div>{children}</div>
      <aside className="pv" aria-label={t("vorschau")}>
        <button type="button" className="ibtn pv-tg" onClick={() => setSchmal(!schmal)} aria-label={t("vorschauLeiste")} aria-expanded={!schmal}>
          <Ico n="chevronRechts" s={15} />
        </button>
        <div className="pv-rail">
          <span>{t("vorschau")}</span>
        </div>
        <div className="pv-in" inert={schmal}>
          {vorschau}
        </div>
      </aside>
    </div>
  );
}

/** Kleiner Bauplan der Seite. Die Stelle des aktiven Abschnitts leuchtet auf. */
export function Bauplan({ typ }: { typ: "kurs" | "produkt" }) {
  const t = useTranslations("verwaltung");
  const zone = (cls: string, z: string, striche = 0, fuss = false) => (
    <span className={`pm-z pm-${cls}`} data-z={z} key={z}>
      <em>{t(`${typ}.zone.${z}`)}</em>
      {Array.from({ length: striche }, (_, i) => (
        <i key={i} />
      ))}
      {fuss && <b />}
    </span>
  );
  return (
    <div className="pm" aria-hidden="true">
      <div className={`pm-pg ${typ === "kurs" ? "pm-kurs" : "pm-prod"}`}>
        <span className="pm-nav">
          <i />
          <i />
          <i />
        </span>
        <div className="pm-cols">
          {typ === "kurs" ? (
            <>
              <div className="pm-c">{[zone("bild", "bild"), zone("kopf", "kopf", 2), zone("inh", "inhalt", 3), zone("lei", "leitung")]}</div>
              <div className="pm-c pm-side">{zone("box", "box", 2, true)}</div>
            </>
          ) : (
            <>
              <div className="pm-c">{zone("bild", "bild")}</div>
              <div className="pm-c">{[zone("kopf", "kopf", 2), zone("inh", "inhalt", 3)]}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
