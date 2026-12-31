"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Ico } from "@/components/ui/Ico";
import { KinderZahl } from "@/components/werkstatt/KinderZahl";
import { kinderMax, terminZeilen, type KursKarte, type WerkstattTermin } from "@/lib/kurse";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { KursZeile } from "./KursZeile";

/** Kreativwerkstatt in der Kursliste: Zeile mit dem nächsten Mittwoch, darunter aufklappbar alle Termine zum direkten Anmelden. */
export function WerkstattZeile({ c, termine, wa }: { c: KursKarte; termine: WerkstattTermin[]; wa: string }) {
  const t = useTranslations("anmeldung");
  const id = useId();
  const [auf, setAuf] = useState(false);
  const [wahl, setWahl] = useState<string[]>([]);
  const [kinder, setKinder] = useState(1);
  const gewaehlt = termine.filter((d) => wahl.includes(d.id));
  const max = kinderMax(gewaehlt);

  const umschalten = (d: WerkstattTermin) => {
    const neu = wahl.includes(d.id) ? wahl.filter((x) => x !== d.id) : [...wahl, d.id];
    setWahl(neu);
    setKinder((k) => Math.min(k, kinderMax(termine.filter((x) => neu.includes(x.id)))));
  };

  return (
    <div className={clsx("kw-zeile", auf && "is-auf")}>
      <KursZeile c={c} />
      <button className="kw-auf" type="button" aria-expanded={auf} aria-controls={id} onClick={() => setAuf(!auf)} data-snd="soft">
        <Ico n="kalender" s={14} />
        <span>{auf ? t("termineZuklappen") : t("termineAufklappen", { n: termine.length })}</span>
        <Ico n="chevronUnten" s={13} />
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
                  {d.gratis && <em className="gratis-chip">{t("gratisSchnupper")}</em>}
                  <b>{`${d.wd} ${d.day}. ${d.mon}`}</b>
                  {d.title && <span>{d.title}</span>}
                  <small className={clsx(d.frei === 0 ? "is-full" : d.frei <= 2 && "is-low")}>{t("plaetze", { n: d.frei })}</small>
                </button>
              );
            })}
          </div>
          <div className="kw-panel-f">
            <div className="kw-kinder">
              <KinderZahl n={kinder} max={max} onWahl={setKinder} />
              <small className="mute">{t("mehrKinder")}</small>
            </div>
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
          <p className="kw-note mute">{t("wirBestaetigenJedenPlatz")}</p>
        </div>
      </div>
    </div>
  );
}
