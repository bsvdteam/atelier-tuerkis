"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Fragment, useId, useState } from "react";
import { Ico } from "@/components/ui/Ico";
import { KinderZahl } from "@/components/werkstatt/KinderZahl";
import { kinderMax, terminZeilen, wochenZwischen, type KursKarte, type WerkstattTermin } from "@/lib/kurse";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { Punkte } from "./Plaetze";
import { KursZeile } from "./KursZeile";

/** So viele Mittwoche zeigt die Zeitleiste, auf dem Handy nur die ersten vier. */
const LEISTE = 6;
const LEISTE_HANDY = 4;

/**
 * Kreativwerkstatt in der Kursliste: Zeile mit dem nächsten Mittwoch, darunter eine Zeitleiste im
 * Zwei-Wochen-Rhythmus (Abstände nach echten Wochen). Ein Klick klappt alle Termine als Kalenderblätter auf.
 */
export function WerkstattZeile({ c, termine, wa }: { c: KursKarte; termine: WerkstattTermin[]; wa: string }) {
  const t = useTranslations("anmeldung");
  const id = useId();
  const [auf, setAuf] = useState(false);
  const [wahl, setWahl] = useState<string[]>([]);
  const [kinder, setKinder] = useState(1);
  const gewaehlt = termine.filter((d) => wahl.includes(d.id));
  const max = kinderMax(gewaehlt);
  const leiste = termine.slice(0, LEISTE);
  const mehr = termine.length - leiste.length;

  const umschalten = (d: WerkstattTermin) => {
    const neu = wahl.includes(d.id) ? wahl.filter((x) => x !== d.id) : [...wahl, d.id];
    setWahl(neu);
    setKinder((k) => Math.min(k, kinderMax(termine.filter((x) => neu.includes(x.id)))));
  };

  return (
    <div className={clsx("kw-zeile", auf && "is-auf")}>
      <KursZeile c={c} />
      <button className="kw-leiste" type="button" aria-expanded={auf} aria-controls={id} onClick={() => setAuf(!auf)} data-snd="soft">
        <span className="kw-rh">
          <Ico n="kalender" s={13} />
          {t("naechsteTermine")}
        </span>
        <span className="kw-lauf" aria-hidden="true">
          {leiste.map((d, i) => (
            <Fragment key={d.id}>
              {i > 0 && <i className={clsx("kw-lauf-s", i >= LEISTE_HANDY && "is-weit")} style={{ flexGrow: wochenZwischen(leiste[i - 1].datum, d.datum) }} />}
              <span className={clsx("kw-lauf-p", wahl.includes(d.id) && "is-on", d.gratis && "is-gratis", d.frei === 0 && "is-voll", i >= LEISTE_HANDY && "is-weit")}>
                {d.gratis && <em>{t("gratis")}</em>}
                <i />
                <small>{d.kurz}</small>
              </span>
            </Fragment>
          ))}
          {mehr > 0 && <span className="kw-lauf-m">{t("mehrTermine", { n: mehr })}</span>}
          {termine.length > LEISTE_HANDY && <span className="kw-lauf-m is-handy">{t("mehrTermine", { n: termine.length - LEISTE_HANDY })}</span>}
        </span>
        <span className="kw-cta">
          <span>{auf ? t("termineZuklappen") : t("termineAufklappen")}</span>
          <Ico n="chevronUnten" s={13} />
        </span>
      </button>
      <div className="kw-panel" id={id} inert={!auf}>
        <div className="kw-panel-in">
          <span className="label">{t("waehleTermine")}</span>
          <div className="kw-tage">
            {termine.map((d) => {
              const an = wahl.includes(d.id);
              return (
                <button
                  className={clsx("kw-tag", an && "is-on", d.gratis && "is-gratis")}
                  type="button"
                  onClick={() => umschalten(d)}
                  aria-pressed={an}
                  disabled={!an && d.frei < kinder}
                  data-snd="pop"
                  key={d.id}
                >
                  <span className="kw-tag-k">
                    <span>{d.wd}</span>
                    {d.gratis && <em className="gratis-chip">{t("gratis")}</em>}
                    <span className="kw-chk" aria-hidden="true">
                      <Ico n="haken" s={11} />
                    </span>
                  </span>
                  <b className="serif">{Number(d.day)}</b>
                  <span className="kw-tag-m">{d.monLang}</span>
                  {(d.gratis || d.title) && (
                    <span className="kw-tag-t">
                      {d.gratis && <b>{t("schnupperkurs")}</b>}
                      {d.title}
                    </span>
                  )}
                  <span className="kw-tag-f">
                    <Punkte seats={d.seats} />
                    <small className={clsx(d.frei === 0 ? "is-full" : d.frei <= 2 && "is-low")}>{t("plaetze", { n: d.frei })}</small>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="kw-panel-f">
            <div className="kw-kinder">
              <KinderZahl n={kinder} max={max} onWahl={setKinder} />
              <small className="mute">{t("mehrKinder")}</small>
            </div>
            <div className="kw-senden">
              <span className={clsx("kw-sum", gewaehlt.length > 0 && "is-on")} aria-live="polite">
                {t("gewaehlt", { n: gewaehlt.length })}
              </span>
              <a
                className={clsx("btn btn-tq", !gewaehlt.length && "is-off")}
                href={gewaehlt.length ? buildWhatsAppUrl(wa, t("waAnmelden", { termine: terminZeilen(gewaehlt, t("gratisSchnupper")), kinder })) : undefined}
                aria-disabled={!gewaehlt.length}
                target="_blank"
                rel="noopener"
              >
                <Ico n="whatsapp" s={15} />
                <span>{t("perWhatsappAnmelden")}</span>
              </a>
            </div>
          </div>
          <p className="kw-note mute">{t("wirBestaetigenJedenPlatz")}</p>
        </div>
      </div>
    </div>
  );
}
