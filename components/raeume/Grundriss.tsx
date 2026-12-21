"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useState } from "react";

const ZONEN = [
  { id: "lavabo", ort: "left-[24.39%] top-[10.00%]" },
  { id: "tee", ort: "left-[28.05%] top-[28.84%]" },
  { id: "kunst1", ort: "left-[71.95%] top-[27.21%]" },
  { id: "kunst2", ort: "left-[22.93%] top-[62.56%]" },
  { id: "regale", ort: "left-[52.68%] top-[22.09%]" },
  { id: "eingang", ort: "left-[81.22%] top-[91.40%]" },
] as const;

/** Interaktiver Grundriss: Punkte zeigen, was wo steht. */
export function Grundriss() {
  const t = useTranslations("raeume");
  const [aktiv, setAktiv] = useState(0);
  const zone = ZONEN[aktiv];
  const teil = (cls: string, id: (typeof ZONEN)[number]["id"]) => clsx(cls, zone.id === id && "is-on");
  return (
    <div className="plan-w rv">
      <div className="fplan">
        <svg className="fp-svg" viewBox="0 0 820 860" role="img" aria-label={t("grundrissDesAteliers")}>
          <defs>
            <pattern id="fp-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(21,32,31,.28)" strokeWidth="1" />
            </pattern>
            <pattern id="fp-tile" width="14" height="14" patternUnits="userSpaceOnUse">
              <path d="M14 0H0V14" fill="none" stroke="rgba(46,158,164,.28)" strokeWidth=".8" />
            </pattern>
          </defs>
          <rect className="fp-floor" x="54" y="54" width="692" height="692" />
          <rect x="54" y="54" width="290" height="100" fill="url(#fp-tile)" />
          <g className="fp-dim">
            <path d="M40 22H760M40 16v12M760 16v12" />
            <path d="M20 40V760M14 40h12M14 760h12" />
          </g>
          <text className="fp-d" x="400" y="14" textAnchor="middle">{t("ca9M")}</text>
          <text className="fp-d" x="12" y="400" textAnchor="middle" transform="rotate(-90 12 400)">{t("ca10M")}</text>
          <rect className="fp-wall" x="40" y="40" width="720" height="14" />
          <rect className="fp-wall" x="40" y="40" width="14" height="110" />
          <rect className="fp-wall" x="40" y="330" width="14" height="90" />
          <rect className="fp-wall" x="40" y="600" width="14" height="160" />
          <rect className="fp-wall" x="746" y="40" width="14" height="720" />
          <rect className="fp-wall" x="40" y="746" width="522" height="14" />
          <rect className="fp-wall" x="676" y="746" width="84" height="14" />
          <rect className="fp-win" x="40" y="150" width="14" height="180" />
          <line className="fp-win-l" x1="47" y1="150" x2="47" y2="330" />
          <rect className="fp-win" x="40" y="420" width="14" height="180" />
          <line className="fp-win-l" x1="47" y1="420" x2="47" y2="600" />
          <text className="fp-l fp-l-s" x="76" y="240" textAnchor="middle" transform="rotate(-90 76 240)">{t("fenster")}</text>
          <text className="fp-l fp-l-s" x="76" y="510" textAnchor="middle" transform="rotate(-90 76 510)">{t("fenster")}</text>
          <rect className="fp-wall" x="402" y="114" width="8" height="300" />
          <rect className="fp-door" x="673" y="632" width="4" height="114" />
          <path className="fp-swing" d="M562 746A114 114 0 0 1 676 632" />
          <rect className={teil("fp-land fp-z", "eingang")} x="562" y="760" width="114" height="52" rx="4" />
          <text className="fp-l" x="619" y="791" textAnchor="middle">{t("eingang")}</text>
          <rect className={teil("fp-counter fp-z", "lavabo")} x="54" y="54" width="280" height="62" />
          <rect className="fp-basin" x="92" y="66" width="80" height="40" rx="12" />
          <circle className="fp-drain" cx="132" cy="88" r="3" />
          <rect className="fp-tap" x="128" y="57" width="8" height="10" rx="2" />
          <rect x="228" y="54" width="106" height="62" fill="url(#fp-hatch)" />
          <line className="fp-thin" x1="228" y1="54" x2="228" y2="116" />
          <text className="fp-l" x="132" y="140" textAnchor="middle">{t("lavabo")}</text>
          <text className="fp-l" x="281" y="140" textAnchor="middle">{t("glaeser")}</text>
          <rect className={teil("fp-shelf fp-z", "regale")} x="430" y="54" width="290" height="40" />
          <rect x="430" y="54" width="290" height="40" fill="url(#fp-hatch)" />
          <rect className={teil("fp-shelf fp-z", "regale")} x="410" y="118" width="44" height="292" />
          <rect x="410" y="118" width="44" height="292" fill="url(#fp-hatch)" />
          <rect className={teil("fp-shelf fp-z", "regale")} x="706" y="400" width="40" height="190" />
          <rect x="706" y="400" width="40" height="190" fill="url(#fp-hatch)" />
          <rect className={teil("fp-shelf fp-z", "regale")} x="260" y="706" width="180" height="40" />
          <rect x="260" y="706" width="180" height="40" fill="url(#fp-hatch)" />
          <text className="fp-l" x="575" y="79" textAnchor="middle">{t("regale")}</text>
          <text className="fp-l" x="436" y="265" textAnchor="middle" transform="rotate(90 436 265)">{t("regale")}</text>
          <text className="fp-l" x="731" y="495" textAnchor="middle" transform="rotate(90 731 495)">{t("regale")}</text>
          <text className="fp-l" x="350" y="731" textAnchor="middle">{t("regal")}</text>
          <rect className="fp-seat" x="124" y="192" width="28" height="26" rx="5" />
          <rect className="fp-back" x="119" y="194" width="5" height="22" rx="2" />
          <rect className="fp-seat" x="308" y="192" width="28" height="26" rx="5" />
          <rect className="fp-back" x="336" y="194" width="5" height="22" rx="2" />
          <rect className="fp-seat" x="124" y="262" width="28" height="26" rx="5" />
          <rect className="fp-back" x="119" y="264" width="5" height="22" rx="2" />
          <rect className="fp-seat" x="308" y="262" width="28" height="26" rx="5" />
          <rect className="fp-back" x="336" y="264" width="5" height="22" rx="2" />
          <rect className="fp-seat" x="124" y="332" width="28" height="26" rx="5" />
          <rect className="fp-back" x="119" y="334" width="5" height="22" rx="2" />
          <rect className="fp-seat" x="308" y="332" width="28" height="26" rx="5" />
          <rect className="fp-back" x="336" y="334" width="5" height="22" rx="2" />
          <rect className="fp-seat" x="216" y="138" width="28" height="26" rx="5" />
          <rect className="fp-back" x="218" y="133" width="24" height="5" rx="2" />
          <rect className="fp-seat" x="216" y="386" width="28" height="26" rx="5" />
          <rect className="fp-back" x="218" y="412" width="24" height="5" rx="2" />
          <rect className={teil("fp-wood fp-z", "tee")} x="160" y="172" width="140" height="206" rx="4" />
          <text className="fp-l" x="230" y="279" textAnchor="middle">{t("teetisch")}</text>
          <circle className="fp-stool" cx="503" cy="205" r="11" />
          <circle className="fp-stool-i" cx="503" cy="205" r="4" />
          <circle className="fp-stool" cx="677" cy="205" r="11" />
          <circle className="fp-stool-i" cx="677" cy="205" r="4" />
          <circle className="fp-stool" cx="503" cy="260" r="11" />
          <circle className="fp-stool-i" cx="503" cy="260" r="4" />
          <circle className="fp-stool" cx="677" cy="260" r="11" />
          <circle className="fp-stool-i" cx="677" cy="260" r="4" />
          <circle className="fp-stool" cx="503" cy="315" r="11" />
          <circle className="fp-stool-i" cx="503" cy="315" r="4" />
          <circle className="fp-stool" cx="677" cy="315" r="11" />
          <circle className="fp-stool-i" cx="677" cy="315" r="4" />
          <circle className="fp-stool" cx="560" cy="153" r="11" />
          <circle className="fp-stool-i" cx="560" cy="153" r="4" />
          <circle className="fp-stool" cx="560" cy="367" r="11" />
          <circle className="fp-stool-i" cx="560" cy="367" r="4" />
          <circle className="fp-stool" cx="620" cy="153" r="11" />
          <circle className="fp-stool-i" cx="620" cy="153" r="4" />
          <circle className="fp-stool" cx="620" cy="367" r="11" />
          <circle className="fp-stool-i" cx="620" cy="367" r="4" />
          <rect className={teil("fp-cloth fp-z", "kunst1")} x="520" y="172" width="140" height="178" rx="3" />
          <text className="fp-l" x="590" y="265" textAnchor="middle">{t("kunsttisch")}</text>
          <circle className="fp-stool" cx="105" cy="515" r="11" />
          <circle className="fp-stool-i" cx="105" cy="515" r="4" />
          <circle className="fp-stool" cx="271" cy="515" r="11" />
          <circle className="fp-stool-i" cx="271" cy="515" r="4" />
          <circle className="fp-stool" cx="105" cy="565" r="11" />
          <circle className="fp-stool-i" cx="105" cy="565" r="4" />
          <circle className="fp-stool" cx="271" cy="565" r="11" />
          <circle className="fp-stool-i" cx="271" cy="565" r="4" />
          <circle className="fp-stool" cx="105" cy="615" r="11" />
          <circle className="fp-stool-i" cx="105" cy="615" r="4" />
          <circle className="fp-stool" cx="271" cy="615" r="11" />
          <circle className="fp-stool-i" cx="271" cy="615" r="4" />
          <circle className="fp-stool" cx="165" cy="463" r="11" />
          <circle className="fp-stool-i" cx="165" cy="463" r="4" />
          <circle className="fp-stool" cx="165" cy="667" r="11" />
          <circle className="fp-stool-i" cx="165" cy="667" r="4" />
          <circle className="fp-stool" cx="212" cy="463" r="11" />
          <circle className="fp-stool-i" cx="212" cy="463" r="4" />
          <circle className="fp-stool" cx="212" cy="667" r="11" />
          <circle className="fp-stool-i" cx="212" cy="667" r="4" />
          <rect className={teil("fp-cloth fp-z", "kunst2")} x="122" y="480" width="132" height="170" rx="3" />
          <text className="fp-l" x="188" y="569" textAnchor="middle">{t("kunsttisch")}</text>
          <g className="fp-north" transform="translate(790 816)">
            <circle r="14" />
            <path d="M0 -10L5 6 0 3 -5 6z" />
          </g>
          <text className="fp-l" x="790" y="846" textAnchor="middle">{t("n")}</text>
          <text className="fp-d" x="40" y="846">{t("grundrissSchematischNichtMassstaeblich")}</text>
        </svg>
          {ZONEN.map((z, i) => (
            <button className={clsx("hs", z.ort, i === aktiv && "is-on")} type="button" onClick={() => setAktiv(i)} onPointerEnter={() => setAktiv(i)} aria-label={t(`zone.${z.id}.titel`)} aria-pressed={i === aktiv} key={z.id}>
              <i />
            </button>
          ))}
      </div>
        <div className="zinfo" aria-live="polite">
          <span className="label">{`0${aktiv + 1} / 0${ZONEN.length}`}</span>
          <h3 className="serif">{t(`zone.${zone.id}.titel`)}</h3>
          <p>{t(`zone.${zone.id}.text`)}</p>
          <div className="znav">
            {ZONEN.map((z, i) => (
              <button className={clsx("zdot", i === aktiv && "is-on")} type="button" onClick={() => setAktiv(i)} aria-label={t(`zone.${z.id}.titel`)} key={z.id} />
            ))}
          </div>
        </div>
    </div>
  );
}
