"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { AnfrageHinweis } from "@/components/ui/AnfrageHinweis";
import { Auswahl } from "@/components/ui/Auswahl";
import { Ico } from "@/components/ui/Ico";
import { Link } from "@/i18n/navigation";
import { FILTER_ARTEN, FILTER_GRUPPEN, filterAdresse, filterLesen, KEIN_FILTER, passt, type KursFilter } from "@/lib/filter";
import type { KursKarte } from "@/lib/kurse";
import { PERSONEN, TECHNIKEN } from "@/lib/techniken";
import { KursZeile } from "./KursZeile";

/** Liest den Filter aus der Adresse. Ohne Browser (erste Auslieferung) zeigt KursListe alles. */
export function KursListeMitFilter({ karten }: { karten: KursKarte[] }) {
  return <KursListe karten={karten} filter={filterLesen(useSearchParams())} />;
}

export function KursListe({ karten, filter: f }: { karten: KursKarte[]; filter: KursFilter }) {
  const t = useTranslations("kurse");
  const setzen = (neu: Partial<KursFilter>) =>
    window.history.replaceState(null, "", window.location.pathname + filterAdresse({ ...f, ...neu }));
  const zurueck = () => setzen(KEIN_FILTER);
  /** Anzahl Treffer, wenn man diesen einen Filter so setzen würde. */
  const anzahl = (neu: Partial<KursFilter>) => karten.filter((c) => passt(c, { ...f, ...neu })).length;

  const treffer = karten.filter((c) => passt(c, f));
  const monate = [...new Map(karten.map((c) => [c.monat, c.monatName]))];
  const arten = ["", ...FILTER_ARTEN, ...(f.art === "spezial" ? ["spezial"] : [])];
  const aktiv = JSON.stringify(f) !== JSON.stringify(KEIN_FILTER);

  return (
    <>
      <div className="fbar-wrap">
        <div className="wrap">
          <div className="fbar">
            <div className="f-row">
              <span className="f-lab">{t("angebot")}</span>
              <div className="chips">
                {arten.map((a) => (
                  <button type="button" className={clsx("chip", f.art === a && "is-on")} aria-pressed={f.art === a} onClick={() => setzen({ art: a })} key={a}>
                    {t(`art.${a || "alle"}`)} <sup>{anzahl({ art: a })}</sup>
                  </button>
                ))}
              </div>
              <div className="f-end">
                <Auswahl
                  titel={t("technik")}
                  wert={f.technik}
                  onWahl={(technik) => setzen({ technik })}
                  optionen={[
                    { wert: "", name: t("alleTechniken"), kurz: t("art.alle"), farbe: "transparent" },
                    ...TECHNIKEN.map((x) => ({ wert: x.slug, name: x.name, farbe: x.farbe })),
                    { wert: "ohne", name: t("ohneTechnik"), farbe: "var(--color-saison)" },
                  ].map((o) => ({ ...o, text: t("angebote", { n: anzahl({ technik: o.wert }) }) }))}
                />
                <Auswahl
                  titel={t("wann")}
                  ico="kalender"
                  wert={f.monat}
                  onWahl={(monat) => setzen({ monat })}
                  optionen={[["", t("alleTermine")], ...monate].map(([wert, name]) => ({
                    wert,
                    name,
                    kurz: wert ? name : t("art.alle"),
                    text: t("angebote", { n: anzahl({ monat: wert }) }),
                  }))}
                />
              </div>
            </div>
            <div className="f-row">
              <span className="f-lab">{t("fuerWen")}</span>
              <div className="chips">
                {["", ...Object.keys(FILTER_GRUPPEN)].map((a) => (
                  <button type="button" className={clsx("chip", f.fuer === a && "is-on")} aria-pressed={f.fuer === a} onClick={() => setzen({ fuer: a })} key={a}>
                    {t(`fuer.${a || "alle"}`)} <sup>{anzahl({ fuer: a })}</sup>
                  </button>
                ))}
              </div>
              <div className="f-end">
                <button type="button" className={clsx("tog", f.frei && "is-on")} onClick={() => setzen({ frei: !f.frei })} aria-pressed={f.frei}>
                  <span className="tog-t" />
                  <span>{t("nurMitFreienPlaetzen")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <section className="klist">
        <div className="wrap">
          <div className="k-head">
            <p className="k-count" aria-live="polite">
              <span className="serif">{treffer.length}</span> {t("angeboteWort", { n: treffer.length })}
              {f.mit && ` ${t("mitPerson", { name: PERSONEN.find((p) => p.key === f.mit)!.name })}`}
            </p>
            {aktiv && (
              <button type="button" className="tl" onClick={zurueck}>
                <span>{t("filterZuruecksetzen")}</span>
                <Ico n="wiederholen" s={13} />
              </button>
            )}
          </div>
          {monate.map(([monat, name]) => {
            const liste = treffer.filter((c) => c.monat === monat);
            if (!liste.length) return null;
            return (
              <div className="month" key={monat}>
                <div className="month-head">
                  <span className="serif">{name}</span>
                  <span className="label">{t("angebote", { n: liste.length })}</span>
                </div>
                <div className="rows">
                  {liste.map((c) => (
                    <KursZeile c={c} key={c.id} />
                  ))}
                </div>
              </div>
            );
          })}
          {!treffer.length && (
            <div className="emp">
              <span className="emp-art" aria-hidden="true">
                <span className="emp-halo" />
                <svg viewBox="0 0 160 120">
                  <g className="emp-d">
                    <path pathLength="1" d="M22 36c18-7 40-6 58 6v60c-18-11-40-12-58-6z" />
                    <path pathLength="1" d="M138 36c-18-7-40-6-58 6v60c18-11 40-12 58-6z" />
                    <path className="emp-dot" pathLength="1" d="M34 54h32M34 64h26M34 74h30" />
                  </g>
                  <g className="emp-sway [transform-origin:116px_32px]">
                    <path className="emp-ac" pathLength="1" d="M116 32v30l-6-5-6 5V34" />
                  </g>
                </svg>
              </span>
              <p className="serif emp-title">{t("leerTitel")}</p>
              <p className="emp-text">{t("leerText")}</p>
              <div className="emp-act">
                <Link className="btn btn-tq" href="/anfrage">
                  <span>{t("kursAnfragen")}</span>
                  <Ico n="pfeil" s={14} />
                </Link>
                <button type="button" className="tl" onClick={zurueck}>
                  <span>{t("auswahlZuruecksetzen")}</span>
                </button>
              </div>
            </div>
          )}
          <AnfrageHinweis titel={t("gruppeTitel")} text={t("gruppeText")} knopf={t("kursAnfragen")} />
        </div>
      </section>
    </>
  );
}
