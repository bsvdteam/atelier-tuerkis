"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Punkte } from "@/components/kurse/Plaetze";
import { Ico } from "@/components/ui/Ico";
import { kinderMax, terminZeilen, type WerkstattTermin } from "@/lib/kurse";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { KinderZahl } from "./KinderZahl";

/** Mittwoche auswählen und gesammelt per WhatsApp anmelden, auch für mehrere Kinder. */
export function TerminWahl({ termine, zeit, preis, wa }: { termine: WerkstattTermin[]; zeit: string; preis: string; wa: string }) {
  const t = useTranslations("kreativwerkstatt");
  const a = useTranslations("anmeldung");
  const [wahl, setWahl] = useState<string[]>([]);
  const [kinder, setKinder] = useState(1);
  const [neu, setNeu] = useState<string | null>(null);
  const [rand, setRand] = useState({ oben: false, unten: false });
  const liste = useRef<HTMLDivElement>(null);
  const gewaehlt = termine.filter((d) => wahl.includes(d.id));

  const umschalten = (id: string) => {
    const an = wahl.includes(id);
    const neuWahl = an ? wahl.filter((x) => x !== id) : [...wahl, id];
    setWahl(neuWahl);
    setNeu(an ? null : id);
    setKinder((k) => Math.min(k, kinderMax(termine.filter((x) => neuWahl.includes(x.id)))));
  };
  // Feste Kartenhöhe: Die Liste scrollt in sich, ein neu gewählter Termin rückt ins Bild, der Knopf bleibt am Platz.
  const raender = () => {
    const el = liste.current;
    if (!el) return;
    setRand({ oben: el.scrollTop > 2, unten: el.scrollTop + el.clientHeight < el.scrollHeight - 2 });
  };
  useEffect(() => {
    const el = liste.current;
    const li = neu ? el?.querySelector<HTMLElement>(`[data-id="${neu}"]`) : null;
    if (el && li && (li.offsetTop < el.scrollTop || li.offsetTop + li.offsetHeight > el.scrollTop + el.clientHeight)) {
      const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({ top: li.offsetTop + li.offsetHeight - el.clientHeight, behavior: ruhig ? "auto" : "smooth" });
    }
    raender();
  }, [neu, wahl]);
  return (
    <div className="kw-book">
      <div className="kd-list">
        {termine.map((d) => {
          const an = wahl.includes(d.id);
          return (
            <button
              className={clsx("kd-row", an && "is-on", d.gratis && "is-gratis")}
              type="button"
              onClick={() => umschalten(d.id)}
              aria-pressed={an}
              disabled={!an && d.frei < kinder}
              data-snd="pop"
              key={d.id}
            >
              <span className="kd-chk">
                <svg viewBox="0 0 26 26" aria-hidden="true">
                  <path d="M5 13.5c2 1.6 3.6 3.6 5 6 2.6-6.4 6.6-11.2 12-15" pathLength="1" />
                </svg>
              </span>
              <span className="kd-date">
                <b className="serif">{d.day}</b>
                <span>
                  {d.wd}
                  <br />
                  {d.mon}
                </span>
              </span>
              <span className="kd-main">
                {d.gratis && <em className="gratis-chip">{a("gratisSchnupper")}</em>}
                <span className="kd-title">{d.title}</span>
                <span className="kd-meta">{zeit}</span>
              </span>
              <span className="kd-seat">
                <Punkte seats={d.seats} />
                <span className={clsx("seat-txt", d.frei === 0 ? "is-full" : d.frei <= 2 && "is-low")}>{a("plaetze", { n: d.frei })}</span>
              </span>
            </button>
          );
        })}
      </div>
      <aside className="kw-sum" aria-live="polite">
        <span className="label">{t("deineAuswahl")}</span>
        <div className="kw-count">
          <span className="serif" key={gewaehlt.length}>
            {gewaehlt.length}
          </span>
          <span>{t("gewaehlt", { n: gewaehlt.length })}</span>
        </div>
        <div className={clsx("kw-sel-w", rand.oben && "is-oben", rand.unten && "is-unten")} ref={liste} onScroll={raender} onAnimationEnd={raender}>
          {gewaehlt.length === 0 ? (
            <p className="kw-empty">{t("nochKeinTerminGewaehlt")}</p>
          ) : (
            <ul className="kw-sel">
              {gewaehlt.map((d) => (
                <li key={d.id} data-id={d.id}>
                  <span>{`${d.wd} ${d.day}. ${d.mon}`}</span>
                  <span className="mute">{d.title}</span>
                  <button className="kw-x" type="button" onClick={() => umschalten(d.id)} aria-label={t("entfernen", { termin: `${d.wd} ${d.day}. ${d.mon}` })} data-snd="soft">
                    <Ico n="schliessen" s={12} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <KinderZahl n={kinder} max={kinderMax(gewaehlt)} onWahl={setKinder} />
        <div className="kw-price">
          <span>{t("proNachmittag")}</span>
          <span>{preis}</span>
        </div>
        <a
          className={clsx("btn btn-tq btn-block", gewaehlt.length === 0 && "is-off")}
          href={gewaehlt.length ? buildWhatsAppUrl(wa, a("waAnmelden", { termine: terminZeilen(gewaehlt, a("gratisSchnupper")), kinder })) : undefined}
          aria-disabled={gewaehlt.length === 0}
          target="_blank"
          rel="noopener"
        >
          <Ico n="whatsapp" s={16} />
          <span>{a("perWhatsappAnmelden")}</span>
        </a>
        <p className="kw-note">{a("wirBestaetigenJedenPlatz")}</p>
      </aside>
    </div>
  );
}
