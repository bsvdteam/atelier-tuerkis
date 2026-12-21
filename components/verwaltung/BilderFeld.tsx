"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type ChangeEvent } from "react";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { bildAus, type BildRef } from "@/lib/bilder";
import { bildHochladen } from "@/lib/client/hochladen";
import { schieben } from "@/lib/verwaltung/vorlagen";
import { useVerwaltung } from "./Verwaltung";

/** Titelbild und Galerie. Bilder werden beim Auswählen hochgeladen, gespeichert wird mit dem Formular. */
export function BilderFeld({ bilder, onNeu }: { bilder: BildRef[]; onNeu: (f: (alt: BildRef[]) => BildRef[]) => void }) {
  const t = useTranslations("verwaltung.bilder");
  const { melden } = useVerwaltung();
  const [laedt, setLaedt] = useState<"titel" | "weitere" | null>(null);
  const beschaeftigt = useRef(false);
  const titelbild = bildAus(bilder[0]);

  const laden = async (e: ChangeEvent<HTMLInputElement>, ziel: "titel" | "weitere") => {
    const dateien = [...(e.target.files ?? [])];
    e.target.value = "";
    if (!dateien.length || beschaeftigt.current) return;
    beschaeftigt.current = true;
    setLaedt(ziel);
    const neu: BildRef[] = [];
    let fehler = false;
    for (const d of dateien) {
      try {
        neu.push({ src: await bildHochladen(d) });
      } catch {
        fehler = true;
      }
    }
    beschaeftigt.current = false;
    setLaedt(null);
    if (neu.length) {
      onNeu((alt) => (ziel === "titel" ? [neu[0], ...alt.slice(1), ...neu.slice(1)] : [...alt, ...neu]));
      melden(ziel === "titel" ? t("gespeichert") : t("hinzu", { n: neu.length }));
    }
    if (fehler) melden(t("fehler"));
  };

  return (
    <>
      <div className="imgs">
        {titelbild ? (
          <div className="im im-cv" aria-busy={laedt === "titel"}>
            <span className="crop">
              <Bild bild={titelbild} alt="" sizes="400px" />
            </span>
            <span className="im-cover">
              <Ico n="stern" s={11} />
              {laedt === "titel" ? t("laedt") : t("titelbild")}
            </span>
            <span className="im-a">
              <label className="im-btn">
                <Ico n="hochladen" s={13} />
                <span>{t("ersetzen")}</span>
                <input type="file" accept="image/*" onChange={(e) => laden(e, "titel")} />
              </label>
              <button
                type="button"
                className="im-btn im-ic"
                aria-label={t("titelbildEntfernen")}
                onClick={() => {
                  onNeu((alt) => alt.slice(1));
                  melden(t("weg"));
                }}
              >
                <Ico n="papierkorb" s={13} />
              </button>
            </span>
          </div>
        ) : (
          <label className="drop drop-cv" aria-busy={laedt === "titel"}>
            <Ico n="hochladen" s={22} />
            <b>{laedt === "titel" ? t("laedt") : t("hochladen")}</b>
            <span>{t("hochladenText")}</span>
            <input type="file" accept="image/*" onChange={(e) => laden(e, "titel")} />
          </label>
        )}
        {bilder.slice(1).map((ref, j) => {
          const i = j + 1;
          const b = bildAus(ref);
          return (
            <div className="im" key={`${ref.k ?? ref.src}-${i}`}>
              <span className="crop">{b && <Bild bild={b} alt="" sizes="200px" />}</span>
              <span className="im-a">
                <button
                  type="button"
                  className="im-btn"
                  onClick={() => {
                    onNeu((alt) => schieben(alt, i, 0));
                    melden(t("neuesTitelbild"));
                  }}
                >
                  <Ico n="stern" s={13} />
                  <span>{t("alsTitelbild")}</span>
                </button>
                <button type="button" className="im-btn im-ic" aria-label={t("entfernen")} onClick={() => onNeu((alt) => alt.filter((_, x) => x !== i))}>
                  <Ico n="papierkorb" s={13} />
                </button>
              </span>
            </div>
          );
        })}
        <label className="drop" aria-busy={laedt === "weitere"}>
          <Ico n="plus" s={18} />
          <span>{laedt === "weitere" ? t("laedt") : t("weitere")}</span>
          <input type="file" accept="image/*" multiple onChange={(e) => laden(e, "weitere")} />
        </label>
      </div>
      <p className="imgs-n">
        <Ico n="info" s={14} />
        <span>{t.rich("info", rich)}</span>
      </p>
    </>
  );
}
