"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnfrageHinweis } from "@/components/ui/AnfrageHinweis";
import { Auswahl } from "@/components/ui/Auswahl";
import { Ico } from "@/components/ui/Ico";
import { Link } from "@/i18n/navigation";
import { FILTER_ARTEN, FILTER_GRUPPEN, filterAdresse, filterLesen, KEIN_FILTER, monatVon, monateVon, passt, type KursFilter } from "@/lib/filter";
import type { KursKarte } from "@/lib/kurse";
import { PERSONEN, TECHNIKEN } from "@/lib/techniken";
import { KursZeile } from "./KursZeile";
import { WerkstattZeile } from "./WerkstattZeile";

/** Liest den Filter aus der Adresse. Ohne Browser (erste Auslieferung) zeigt KursListe alles. */
export function KursListeMitFilter({ karten, wa }: { karten: KursKarte[]; wa: string }) {
  return <KursListe karten={karten} filter={filterLesen(useSearchParams())} wa={wa} />;
}

export function KursListe({ karten, filter: f, wa }: { karten: KursKarte[]; filter: KursFilter; wa: string }) {
  const t = useTranslations("kurse");
  const setzen = (neu: Partial<KursFilter>) =>
    window.history.replaceState(null, "", window.location.pathname + filterAdresse({ ...f, ...neu }));
  const zurueck = () => setzen(KEIN_FILTER);
  /** Anzahl Treffer, wenn man diesen einen Filter so setzen würde. */
  const anzahl = (neu: Partial<KursFilter>) => karten.filter((c) => passt(c, { ...f, ...neu })).length;

  const treffer = karten.filter((c) => passt(c, f));
  const monate = monateVon(karten);
  const arten = ["", ...FILTER_ARTEN, ...(f.art === "spezial" ? ["spezial"] : [])];
  const aktiv = JSON.stringify(f) !== JSON.stringify(KEIN_FILTER);
  const gesetzt = [f.art, f.technik, f.fuer, f.monat, f.mit, f.frei].filter(Boolean).length;

  // Handy: Die Filterkarte klebt nicht. Ist sie weggescrollt, öffnet ein Knopf unten dieselben Filter als Blatt.
  const [blatt, setBlatt] = useState(false);
  const [knopf, setKnopf] = useState(false);
  const leiste = useRef<HTMLDivElement>(null);
  const liste = useRef<HTMLElement>(null);
  const zu = useRef<HTMLButtonElement>(null);
  const fab = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const l = leiste.current;
    const k = liste.current;
    if (!l || !k) return;
    let oben = false;
    let drin = false;
    const io = new IntersectionObserver((eintraege) => {
      for (const e of eintraege) {
        if (e.target === l) oben = !e.isIntersecting && e.boundingClientRect.top < 0;
        else drin = e.isIntersecting;
      }
      setKnopf(oben && drin);
      // Unteres Drittel zählt nicht: Läuft die Liste aus, verschwindet der Knopf vor der Fusszeile
    }, { rootMargin: "0px 0px -35% 0px" });
    io.observe(l);
    io.observe(k);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!blatt) return;
    const html = document.documentElement;
    html.classList.add("overflow-hidden");
    zu.current?.focus();
    // Escape schliesst, Tab bleibt im Blatt
    const taste = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBlatt(false);
        return;
      }
      const fb = leiste.current?.querySelector(".fbar");
      if (e.key !== "Tab" || !fb) return;
      const ziele = [...fb.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled])")].filter((x) => x.offsetParent);
      const erstes = ziele[0];
      const letztes = ziele[ziele.length - 1];
      if (e.shiftKey && document.activeElement === erstes) {
        e.preventDefault();
        letztes?.focus();
      } else if (!e.shiftKey && document.activeElement === letztes) {
        e.preventDefault();
        erstes?.focus();
      }
    };
    // Wird das Fenster breiter als das Handy-Layout, gibt es kein Blatt mehr
    const mq = window.matchMedia("(max-width: 720px)");
    const breit = () => !mq.matches && setBlatt(false);
    document.addEventListener("keydown", taste);
    mq.addEventListener("change", breit);
    return () => {
      html.classList.remove("overflow-hidden");
      document.removeEventListener("keydown", taste);
      mq.removeEventListener("change", breit);
    };
  }, [blatt]);
  const blattAuf = () => {
    const l = leiste.current;
    if (l) l.style.setProperty("--fh", `${l.offsetHeight}px`);
    setBlatt(true);
  };
  const blattZu = (zurListe: boolean) => {
    setBlatt(false);
    if (zurListe) liste.current?.scrollIntoView({ block: "start" });
    else fab.current?.focus();
  };

  return (
    <>
      <div className={clsx("fbar-wrap", blatt && "is-blatt")} ref={leiste}>
        {blatt && <button type="button" className="f-scrim" aria-label={t("filterSchliessen")} onClick={() => blattZu(false)} />}
        <div className="wrap">
          <div className="fbar" role={blatt ? "dialog" : undefined} aria-modal={blatt || undefined} aria-label={blatt ? t("filter") : undefined}>
            <div className="f-sheet-h">
              <span className="serif">{t("filter")}</span>
              <button type="button" className="sheet-x" aria-label={t("filterSchliessen")} onClick={() => blattZu(false)} ref={zu}>
                <Ico n="schliessen" s={16} />
              </button>
            </div>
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
            <div className="f-sheet-f">
              {aktiv && (
                <button type="button" className="tl" onClick={zurueck}>
                  <span>{t("filterZuruecksetzen")}</span>
                  <Ico n="wiederholen" s={13} />
                </button>
              )}
              <button type="button" className="btn btn-tq" onClick={() => blattZu(true)}>
                <span>{t("zeigen", { n: treffer.length })}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <button
        type="button"
        className={clsx("f-fab btn", knopf && !blatt && "is-on")}
        onClick={blattAuf}
        aria-hidden={!knopf || blatt}
        tabIndex={knopf && !blatt ? 0 : -1}
        ref={fab}
      >
        <Ico n="regler" s={16} />
        <span>{t("filter")}</span>
        {gesetzt > 0 && <b className="f-fab-n">{gesetzt}</b>}
        <span className="f-fab-m">{t("angebote", { n: treffer.length })}</span>
      </button>
      <section className="klist" ref={liste}>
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
            const liste = treffer.filter((c) => monatVon(c, f.monat) === monat);
            if (!liste.length) return null;
            return (
              <div className="month" key={monat}>
                <div className="month-head">
                  <span className="serif">{name}</span>
                  <span className="label">{t("angebote", { n: liste.length })}</span>
                </div>
                <div className="rows">
                  {liste.map((c) => (c.termine ? <WerkstattZeile c={c} termine={c.termine} wa={wa} key={c.id} /> : <KursZeile c={c} key={c.id} />))}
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
              {/* Gar keine Kurse: nichts zum Zurücksetzen, nur der Weg zur Anfrage. */}
              <p className="serif emp-title">{t(karten.length ? "leerTitel" : "keineKurseTitel")}</p>
              <p className="emp-text">{t(karten.length ? "leerText" : "keineKurseText")}</p>
              <div className="emp-act">
                <Link className="btn btn-tq" href="/anfrage">
                  <span>{t("kursAnfragen")}</span>
                  <Ico n="pfeil" s={14} />
                </Link>
                {karten.length > 0 && (
                  <button type="button" className="tl" onClick={zurueck}>
                    <span>{t("auswahlZuruecksetzen")}</span>
                  </button>
                )}
              </div>
            </div>
          )}
          <AnfrageHinweis titel={t("gruppeTitel")} text={t("gruppeText")} knopf={t("kursAnfragen")} />
        </div>
      </section>
    </>
  );
}
