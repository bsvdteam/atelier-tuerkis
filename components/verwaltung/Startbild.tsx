"use client";

import clsx from "clsx";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState, type ChangeEvent, type KeyboardEvent, type MouseEvent } from "react";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { bildHochladen } from "@/lib/client/hochladen";
import type { Season } from "@/lib/data/types";
import { Flaeche, Hinweis, SchalterZeile, Wahlknopf } from "./bausteine";
import { startbildStand } from "./startbildStand";
import { useVerwaltung } from "./Verwaltung";

const grenzen = (n: number) => Math.round(Math.max(0, Math.min(100, n)));
const PFEIL: Record<string, [number, number]> = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] };

export function Startbild() {
  const t = useTranslations("verwaltung.startbild");
  const b = useTranslations("verwaltung.bilder");
  const { store, heute, tun, melden } = useVerwaltung();
  const { hero } = store;
  const { jetzt, danach, monat } = startbildStand(hero, heute);
  const [ansicht, setAnsicht] = useState<string | null>(null);
  const [laedt, setLaedt] = useState<string | null>(null);
  const bild = hero.seasons.find((s) => s.id === ansicht) ?? jetzt;
  const [x = 50, y = 50] = bild.pos.split(" ").map(parseFloat);

  const punkt = (px: number, py: number) => tun({ art: "startbild.bild", id: bild.id, pos: `${grenzen(px)}% ${grenzen(py)}%` });
  const klick = (e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) return; // Enter oder Leertaste: kein Punkt im Bild
    const r = e.currentTarget.getBoundingClientRect();
    punkt(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  };
  const taste = (e: KeyboardEvent) => {
    const d = PFEIL[e.key];
    if (!d) return;
    e.preventDefault();
    punkt(x + d[0], y + d[1]);
  };
  const laden = async (e: ChangeEvent<HTMLInputElement>, s: Season) => {
    const datei = e.target.files?.[0];
    e.target.value = "";
    if (!datei || laedt) return;
    setLaedt(s.id);
    try {
      const src = await bildHochladen(datei);
      if (await tun({ art: "startbild.bild", id: s.id, pos: "50% 50%", src, alt: t("alt", { name: s.name }) })) {
        setAnsicht(s.id);
        melden(t("gespeichert", { name: s.name }));
      }
    } catch {
      melden(b("fehler"));
    }
    setLaedt(null);
  };

  return (
    <Flaeche titel={t("titel")} text={t("text")}>
      <div className="hb-top">
        <button type="button" className="hm" onClick={klick} onKeyDown={taste} aria-label={t("punkt")}>
          <Image className="hm-img" src={bild.src} alt="" width={1600} height={800} sizes="(max-width: 900px) 100vw, 840px" style={{ objectPosition: bild.pos }} />
          <Image className="hm-blur" src={bild.src} alt="" width={1600} height={800} sizes="(max-width: 900px) 100vw, 840px" style={{ objectPosition: bild.pos }} />
          <span className="hm-veil" />
          <span className="hm-copy">
            <small>{t("probe.klein")}</small>
            <b>{t.rich("probe.gross", rich)}</b>
            <span className="hm-btn">{t("probe.knopf")}</span>
          </span>
          <span className="hm-dot" style={{ left: `${x}%`, top: `${y}%` }} />
          <span className="hm-tag">{bild.id === jetzt.id ? t("jetztOnline") : t("vorschau", { name: bild.name })}</span>
        </button>
        <div className="card hb-side">
          <div className="card-b">
            <SchalterZeile
              cls="trow-first"
              an={hero.auto}
              titel={t("auto")}
              text={t("autoText")}
              onWechsel={async () => {
                if (await tun({ art: "startbild.modus", auto: !hero.auto, fixed: jetzt.id })) melden(t(hero.auto ? "bleibtFest" : "wiederAuto"));
              }}
            />
            {!hero.auto && (
              <div className="f hb-fix" role="group" aria-label={t("fest")}>
                <span>{t("fest")}</span>
                <div className="segs">
                  {hero.seasons.map((s) => (
                    <Wahlknopf
                      an={hero.fixed === s.id}
                      onWahl={() => {
                        setAnsicht(s.id);
                        tun({ art: "startbild.modus", auto: false, fixed: s.id });
                      }}
                      key={s.id}
                    >
                      {s.name}
                    </Wahlknopf>
                  ))}
                </div>
              </div>
            )}
            <div className="hb-now">
              <span className="st on">
                <i />
                {t("online", { name: jetzt.name })}
              </span>
              <small>{hero.auto ? t("ab", { monat, name: danach.name }) : t("nichtAuto")}</small>
            </div>
            <Hinweis ico="fokus">{t("hinweis")}</Hinweis>
          </div>
        </div>
      </div>
      <div className="ssns">
        {hero.seasons.map((s) => (
          <div className={clsx("ssn", s.id === bild.id && "is-view", s.id === jetzt.id && "is-now")} key={s.id}>
            <button type="button" className="ssn-m" onClick={() => setAnsicht(s.id)} aria-label={t("ansehen", { name: s.name })}>
              <Image src={s.src} alt="" width={480} height={300} sizes="(max-width: 900px) 50vw, 240px" style={{ objectPosition: s.pos }} />
              {!s.real && <span className="ssn-ph">{t("platzhalter")}</span>}
              {s.id === jetzt.id && (
                <span className="ssn-now">
                  <i />
                  {t("jetztOnline")}
                </span>
              )}
            </button>
            <div className="ssn-b">
              <span>
                <b>{s.name}</b>
                <small>{s.months}</small>
              </span>
              <label className="btn btn-ghost btn-a" aria-busy={laedt === s.id}>
                <Ico n="hochladen" s={14} />
                <span>{laedt === s.id ? b("laedt") : t("ersetzen")}</span>
                <input type="file" accept="image/*" onChange={(e) => laden(e, s)} />
              </label>
            </div>
          </div>
        ))}
      </div>
    </Flaeche>
  );
}
