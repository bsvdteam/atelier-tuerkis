"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useState, type MouseEvent } from "react";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import type { WerkDetail } from "@/lib/werke";

type Ansicht = { art: "bild"; i: number } | { art: "detail" } | { art: "wand" };
const WAENDE = [
  ["kalkweiss", "#F1EEE8"],
  ["greige", "#DCD3C6"],
  ["salbei", "#C9D1C0"],
  ["nacht", "#33403E"],
];
const GROSS = "(max-width: 1080px) 92vw, 780px";

/** Grosse Ansicht: Bild mit Lupe, Detail und massstäblich an der Wand (bei Bildern mit Massen). */
export function WerkBuehne({ p }: { p: WerkDetail }) {
  const t = useTranslations("werk");
  const [wahl, setWahl] = useState(0);
  const [wand, setWand] = useState(0);
  const titelbild = p.bilder[0];
  const { w, h } = p.masse;

  const ansichten: { name: string; a: Ansicht }[] = [{ name: t(p.bild ? "ansicht.werk" : "ansicht.bild"), a: { art: "bild", i: 0 } }];
  if (p.bild && titelbild) ansichten.push({ name: t("ansicht.detail"), a: { art: "detail" } });
  p.bilder.slice(1).forEach((_, i) => ansichten.push({ name: t("ansicht.weitere", { n: i + 2 }), a: { art: "bild", i: i + 1 } }));
  if (p.bild && w && h && titelbild) ansichten.push({ name: t("ansicht.wand"), a: { art: "wand" } });
  const aktiv = Math.min(wahl, ansichten.length - 1);
  const a = ansichten[aktiv].a;
  const bild = a.art === "bild" ? p.bilder[a.i] : undefined;

  const lupe = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const img = e.currentTarget.querySelector("img");
    img?.style.setProperty("--zx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    img?.style.setProperty("--zy", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };

  return (
    <div className="wd-l enter">
      <div className="wd-view">
        {a.art === "bild" && (
          <div className="wv wv-werk" key={a.i}>
            {bild ? (
              <>
                <div className={clsx("zoomable", p.buehne.form)} style={{ width: `${p.buehne.w}%`, aspectRatio: p.buehne.ar }} onMouseMove={lupe} data-cursor="1">
                  <Bild bild={bild} alt={p.title} lupe sofort sizes={GROSS} />
                </div>
                <span className="wv-hint">
                  <Ico n="vergroessern" s={13} />
                  <span className="pointer-coarse:hidden">{t("zumVergroessernDarueberfahren")}</span>
                  <span className="hidden pointer-coarse:inline">{t("zumVergroessernTippen")}</span>
                </span>
              </>
            ) : (
              <span className="wv-empty" />
            )}
          </div>
        )}
        {a.art === "detail" && (
          <div className="wv wv-detail">
            <figure className="crop">
              <Bild bild={{ ...titelbild, zoom: Math.max(2.4, titelbild.zoom * 2.2) }} alt="" sofort sizes={GROSS} />
            </figure>
            <span className="cap">{t("detailAusDerNaehe")}</span>
          </div>
        )}
        {a.art === "wand" && (
          <div className="wv wv-wall" style={{ background: WAENDE[wand][1] }}>
            <span className="room-floor" />
            <span className="room-art" style={{ width: `${p.wandBreite.toFixed(2)}%`, aspectRatio: `${w} / ${h}` }}>
              <figure className="crop">
                <Bild bild={titelbild} alt="" sofort sizes="300px" />
              </figure>
              <span className="dim dim-w">
                <i />
                <span>{w} cm</span>
              </span>
              <span className="dim dim-h">
                <i />
                <span>{h} cm</span>
              </span>
            </span>
            <svg className="sofa" viewBox="0 0 520 170" aria-hidden="true">
              <path d="M20 60c0-16 10-26 26-26h428c16 0 26 10 26 26v38H20z" fill="#C9BFB0" />
              <path d="M6 88c0-12 8-20 20-20h468c12 0 20 8 20 20v50H6z" fill="#BDB2A2" />
              <path d="M40 138v20M480 138v20" stroke="#6E655A" strokeWidth="5" strokeLinecap="round" />
              <path d="M260 70v66" stroke="rgba(0,0,0,.08)" strokeWidth="2" />
            </svg>
            <span className="room-note">{t("sofa200CmBreit")}</span>
            <div className="room-walls" role="group" aria-label={t("wandfarbe")}>
              {WAENDE.map(([name, farbe], i) => (
                <button type="button" className={clsx("rw", i === wand && "is-on")} style={{ background: farbe }} onClick={() => setWand(i)} aria-label={t(`wand.${name}`)} aria-pressed={i === wand} key={name} />
              ))}
            </div>
          </div>
        )}
      </div>
      {ansichten.length > 1 && (
        <div className="wd-tabs" role="tablist">
          {ansichten.map((x, i) => (
            <button type="button" className={clsx("wd-tab", i === aktiv && "is-on")} role="tab" aria-selected={i === aktiv} onClick={() => setWahl(i)} key={x.name}>
              {x.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
