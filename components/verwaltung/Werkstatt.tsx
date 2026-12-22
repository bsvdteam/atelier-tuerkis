"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Ico } from "@/components/ui/Ico";
import type { Workshop, WorkshopSettings } from "@/lib/data/types";
import { neueId } from "@/lib/verwaltung/vorlagen";
import { datumsteile, inZweiWochen, naechsterMittwoch } from "@/lib/zeit";
import { Flaeche, Hinweis, Leer, useSelbstSichern, Zaehler, ZahlFeld } from "./bausteine";
import { useLoeschen } from "./useLoeschen";
import { useVerwaltung } from "./Verwaltung";

const tagText = (iso: string) => {
  const d = datumsteile(iso);
  return d ? `${d.tag}. ${d.monatLang}` : "";
};

export function Werkstatt() {
  const t = useTranslations("verwaltung.werkstatt");
  const { store, heute, tun, melden } = useVerwaltung();
  const [alte, setAlte] = useState(false);
  const alle = [...store.workshops].sort((a, b) => a.date.localeCompare(b.date));
  const kommende = alle.filter((w) => w.date >= heute);
  const vergangene = alle.filter((w) => w.date < heute);

  const hinzu = async () => {
    const letzter = kommende.at(-1)?.date;
    const termin: Workshop = { id: neueId("w"), date: letzter ? inZweiWochen(letzter) : naechsterMittwoch(heute), theme: "", booked: 0, total: parseInt(store.workshopSettings.max, 10) || 8, on: true };
    if (!(await tun({ art: "mittwoch.speichern", termin }))) return;
    melden(t("hinzu"));
    document.getElementById(`thema-${termin.id}`)?.focus();
  };

  return (
    <Flaeche
      titel={t("titel")}
      text={t("text")}
      aktion={
        <button type="button" className="btn btn-tq btn-a" onClick={hinzu}>
          <Ico n="plus" s={15} />
          <span>{t("neu")}</span>
        </button>
      }
    >
      <div className="ws-g">
        <div className="tbl">
          <div className="wr th">
            {["datum", "thema", "plaetze", "status"].map((s) => (
              <span key={s}>{t(s)}</span>
            ))}
            <span />
          </div>
          {alte && vergangene.map((w) => <Zeile w={w} vorbei key={w.id} />)}
          {kommende.map((w) => (
            <Zeile w={w} key={w.id} />
          ))}
          {kommende.length === 0 && (
            <div className="es-wrap">
              <Leer bild="kalender" titel={t("leer")} text={t("leerText")} klein>
                <button type="button" className="btn btn-ghost btn-a" onClick={hinzu}>
                  <span>{t("neu")}</span>
                </button>
              </Leer>
            </div>
          )}
          {vergangene.length > 0 && (
            <button type="button" className="tbl-fuss" onClick={() => setAlte(!alte)} aria-expanded={alte}>
              {alte ? t("vergangeneZu") : t("vergangene", { n: vergangene.length })}
            </button>
          )}
        </div>
        <Angaben />
      </div>
    </Flaeche>
  );
}

function Zeile({ w, vorbei }: { w: Workshop; vorbei?: boolean }) {
  const t = useTranslations("verwaltung.werkstatt");
  const p = useTranslations("verwaltung.plaetze");
  const { tun, melden } = useVerwaltung();
  const loeschen = useLoeschen();
  const [thema, setThema, jetztSichern] = useSelbstSichern(w.theme, (theme) => tun({ art: "mittwoch.speichern", termin: { ...w, theme: theme.trim() } }));
  const d = datumsteile(w.date)!;
  const voll = w.booked >= w.total;
  return (
    <div className={clsx("wr", !w.on && "is-off", vorbei && "is-alt")}>
      <span className="td-date">
        <b>{d.tag2}</b>
        <small>
          <span>{d.monatKurz}</span>
          <span>{d.wtKurz}</span>
        </small>
      </span>
      <input id={`thema-${w.id}`} className="in" type="text" maxLength={80} value={thema} onChange={(e) => setThema(e.target.value)} onBlur={jetztSichern} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} placeholder={t("themaPh")} aria-label={t("thema")} />
      <Zaehler
        anzeige={`${w.booked} / ${w.total}`}
        minus={w.booked > 0 ? () => tun({ art: "mittwoch.plaetze", id: w.id, plus: -1 }) : null}
        plus={!voll ? () => tun({ art: "mittwoch.plaetze", id: w.id, plus: 1 }) : null}
        textMinus={p("frei")}
        textPlus={p("vergeben")}
      />
      <span className="td-st">
        <button
          type="button"
          className={clsx("st", vorbei ? "" : w.on ? (voll ? "draft" : "on") : "off")}
          disabled={vorbei}
          onClick={async () => {
            if (await tun({ art: "mittwoch.speichern", termin: { ...w, theme: thema.trim(), on: !w.on } })) melden(t(w.on ? "ausTxt" : "anTxt", { datum: tagText(w.date) }));
          }}
        >
          <i />
          {t(vorbei ? "vorbei" : w.on ? (voll ? "ausgebucht" : "findetStatt") : "faelltAus")}
        </button>
      </span>
      <span className="td-act">
        <button type="button" className="ibtn danger" onClick={() => loeschen({ typ: "mittwoch", termin: w, name: t("name", { datum: tagText(w.date) }) })} aria-label={t("loeschen")} title={t("loeschen")}>
          <Ico n="papierkorb" s={15} />
        </button>
      </span>
    </div>
  );
}

function Angaben() {
  const t = useTranslations("verwaltung.werkstatt");
  const f = useTranslations("verwaltung.kurs.feld");
  const { store, tun } = useVerwaltung();
  const zeitFehler = (a: WorkshopSettings) => !a.t0 || !a.t1 || a.t1 <= a.t0;
  const maxFehler = (a: WorkshopSettings) => !(parseInt(a.max, 10) > 0);
  const [a, setA, jetztSichern] = useSelbstSichern(store.workshopSettings, (angaben) => {
    if (!zeitFehler(angaben) && !maxFehler(angaben)) tun({ art: "werkstatt.angaben", angaben });
  });
  const setze = (teil: Partial<WorkshopSettings>) => setA({ ...a, ...teil });
  return (
    <div className="card" onBlur={jetztSichern}>
      <div className="card-h">
        <h3>{t("fuerAlle")}</h3>
      </div>
      <div className="card-b">
        <div className="fg">
          <label className="f">
            <span>{t("von")}</span>
            <input className="in" type="time" value={a.t0} onChange={(e) => setze({ t0: e.target.value })} />
          </label>
          <label className="f">
            <span>{t("bis")}</span>
            <input className={clsx("in", zeitFehler(a) && "err")} type="time" value={a.t1} onChange={(e) => setze({ t1: e.target.value })} aria-invalid={zeitFehler(a)} />
            {zeitFehler(a) && <span className="errt">{f(a.t0 && a.t1 ? "zeitFalsch" : "zeitFehlt")}</span>}
          </label>
          <label className="f">
            <span>{t("alter")}</span>
            <input className="in" type="text" maxLength={40} value={a.age} onChange={(e) => setze({ age: e.target.value })} />
          </label>
          <label className="f">
            <span>{t("max")}</span>
            <ZahlFeld ganz wert={a.max} onWert={(max) => setze({ max })} aria-invalid={maxFehler(a)} />
            {maxFehler(a) && <span className="errt">{t("maxFehlt")}</span>}
          </label>
          {(["price", "price5", "sib"] as const).map((k) => (
            <label className="f" key={k}>
              <span>{t({ price: "preis", price5: "abo", sib: "rabatt" }[k])}</span>
              <ZahlFeld chf wert={a[k]} onWert={(w) => setze({ [k]: w })} placeholder="0" />
            </label>
          ))}
        </div>
        <div className="mt-4">
          <Hinweis>{t("hinweis")}</Hinweis>
        </div>
      </div>
    </div>
  );
}
