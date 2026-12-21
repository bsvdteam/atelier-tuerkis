"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Ico } from "@/components/ui/Ico";
import { STRICHE } from "@/components/ui/TechnikZeichnung";
import { Link } from "@/i18n/navigation";
import type { TechId } from "@/lib/data/types";

export type TechnikEintrag = { id: TechId; href: string; nr: string; name: string; farbe: string; datum: string; text: string };

/** Liste der Techniken. Beim Überfahren zeichnet sich rechts das passende Bild. */
export function TechnikBuehne({ techniken }: { techniken: TechnikEintrag[] }) {
  const t = useTranslations("techniken.buehne");
  const [aktiv, setAktiv] = useState(0);
  const a = techniken[aktiv];
  return (
    <div className="tech-grid">
      <ol className="tech-list">
        {techniken.map((x, i) => (
          <li key={x.href}>
            <Link className={clsx("tech-item", i === aktiv && "is-on")} href={x.href} onMouseEnter={() => setAktiv(i)} onFocus={() => setAktiv(i)}>
              <span className="tech-num">{x.nr}</span>
              <span className="tech-name serif">{x.name}</span>
              <span className="tech-go">
                <Ico n="pfeil" s={14} />
              </span>
              <span className="tech-more">
                <span>
                  <span className="tech-desc">{x.text}</span>
                  <span className="tech-next">
                    <i className="dot" style={{ background: x.farbe }} />
                    {x.datum ? t("naechsterKurs", { next: x.datum }) : t("terminFolgt")}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <div className="stage" style={{ "--c": a.farbe }} aria-hidden="true">
        <span className="cm cm1" />
        <span className="cm cm2" />
        <span className="cm cm3" />
        <span className="cm cm4" />
        <svg className="stage-svg" viewBox="0 0 600 600">
          <g filter="url(#wc)">
            <path className="blob bfill" d="M300 92c96 2 192 56 216 148 24 94-22 196-104 248-84 52-206 50-282-8C58 422 34 322 60 232 88 140 196 90 300 92z" />
            <path className="blob blob-2 bfill b2" d="M318 168c60 4 112 44 120 104s-30 118-92 132-128-8-152-62 0-110 46-148c24-20 50-28 78-26z" />
          </g>
          {techniken.map((x, i) => (
            <g className={clsx("art st-art", i === aktiv && "is-on")} transform="translate(150 150)" key={x.id}>
              {STRICHE[x.id]}
            </g>
          ))}
        </svg>
        <div className="stage-meta">
          <span className="label">{`${a.nr} / 05`}</span>
          <span className="serif stage-name">{a.name}</span>
        </div>
        <div className="stage-foot">
          <span>{a.datum ? t("naechsterKurs", { next: a.datum }) : t("terminFolgt")}</span>
          {/* Auf Touch-Geräten führt ein Tipp direkt zur Technik, die Anleitung zum Überfahren passt dort nicht */}
          <span className="pointer-coarse:hidden">{t("fahrUeberEineTechnik")}</span>
        </div>
      </div>
    </div>
  );
}
