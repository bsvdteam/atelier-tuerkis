"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { Scrib } from "@/components/ui/Scrib";
import { Link } from "@/i18n/navigation";
import type { BildKey } from "@/lib/bilder";
import { introBeendet, introFaellig } from "@/lib/client/intro";
import { snd } from "@/lib/client/klang";
import type { Season } from "@/lib/data/types";
import { Intro } from "./Intro";

const TITEL = ["hier", "wird", "gemalt", "gebastelt", "und", "ausprobiert"];

/** Einblicke unten rechts im Startbild: drei Fotos, alle paar Sekunden wechselt eines. */
const EINBLICKE: BildKey[] = ["raum", "kreativ", "herz", "kw_farben", "st_schnitzen", "kw_eier", "at_gruppe", "kw_natur", "kw_rollen", "kw_tablett"];
const WECHSEL_MS = 4200;
type Platz = { jetzt: number; vorher: number | null };

/** Wechselt reihum einen der drei Plätze. Steht still bei reduzierter Bewegung, unter der Maus und wenn nicht sichtbar. */
function useEinblicke() {
  const [plaetze, setPlaetze] = useState<Platz[]>([0, 1, 2].map((jetzt) => ({ jetzt, vorher: null })));
  const reihe = useRef<HTMLDivElement>(null);
  const halt = useRef(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let platz = 0;
    let naechstes = 3;
    const id = setInterval(() => {
      if (halt.current || document.hidden || !reihe.current?.offsetParent) return;
      const i = platz;
      const neu = naechstes;
      platz = (platz + 1) % 3;
      naechstes = (naechstes + 1) % EINBLICKE.length;
      setPlaetze((alt) => alt.map((p, j) => (j === i ? { jetzt: neu, vorher: p.jetzt } : p)));
    }, WECHSEL_MS);
    return () => clearInterval(id);
  }, []);
  return { plaetze, reihe, halten: (an: boolean) => (halt.current = an) };
}

/**
 * Startbild mit Aquarell-Intro. Das Intro läuft einmal pro Besuch, wenn man auf der Startseite
 * ankommt (nicht bei jedem Seitenwechsel), und lässt sich jederzeit wiederholen.
 */
export function StartHero({ bild, naechster }: { bild: Season; naechster: { href: string; text: string } | null }) {
  const t = useTranslations("start");
  const [intro, setIntro] = useState(introFaellig);
  const [lauf, setLauf] = useState(0);
  const [da, setDa] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);
  const { plaetze, reihe, halten } = useEinblicke();

  const stopp = () => {
    timer.current.forEach(clearTimeout);
    timer.current = [];
  };
  const ablauf = useCallback(() => {
    stopp();
    timer.current.push(
      setTimeout(() => setDa(true), 5450),
      setTimeout(() => {
        setIntro(false);
        introBeendet();
      }, 7600),
    );
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.intro === "ja") ablauf();
    else
      timer.current.push(
        setTimeout(() => {
          setIntro(false);
          setDa(true);
        }, 30),
      );
    return stopp;
  }, [ablauf]);

  const ueberspringen = useCallback(() => {
    stopp();
    setIntro(false);
    setDa(true);
    introBeendet();
  }, []);

  // Handy: Das Intro liegt oben auf der Seite (styles/mobil.css). Wer scrollt, will zum Inhalt.
  useEffect(() => {
    if (!intro) return;
    const schmal = matchMedia("(max-width: 1000px)");
    const weg = () => {
      if (schmal.matches && window.scrollY > 24) ueberspringen();
    };
    window.addEventListener("scroll", weg, { passive: true });
    return () => window.removeEventListener("scroll", weg);
  }, [intro, ueberspringen]);
  const nochmal = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.documentElement.dataset.intro = "ja";
    setDa(false);
    setLauf((n) => n + 1);
    setIntro(true);
    ablauf();
    timer.current.push(
      setTimeout(() => snd("drop"), 1380),
      setTimeout(() => snd("soft"), 5100),
    );
  };

  return (
    <>
      {intro && <Intro key={lauf} onWeiter={ueberspringen} />}
      <section className={clsx("hero", da && "is-in")} aria-label={t("willkommen")}>
        <div className="wrap-wide">
          <div className="hero-frame">
            <Image className="hero-img" src={bild.src} alt={bild.alt} width={1672} height={941} preload sizes="(max-width: 720px) 180vw, 96vw" style={{ objectPosition: bild.pos }} />
            <Image className="hero-blur" src={bild.src} alt="" width={1672} height={941} sizes="320px" style={{ objectPosition: bild.pos }} />
            <div className="hero-veil" />
            <div className="hero-copy">
              <span className="label hero-k">{t("kunstUndKreativAtelier")}</span>
              <h1 className="serif h-hero">
                {TITEL.map((w, i) => (
                  <span key={w}>
                    <span className="w">
                      <span style={{ "--d": i }}>{i === 5 ? <em>{t(w)}</em> : t(w)}</span>
                    </span>{" "}
                    {i === 2 && <br />}
                  </span>
                ))}
              </h1>
              <p className="hero-p">{t("kurseFuerKinderFamilien")}</p>
              <div className="actions hero-act">
                <Link className="btn btn-tq" href="/kurse">
                  <span>{t("kurseAnsehen")}</span>
                  <Ico n="pfeil" s={14} />
                </Link>
                <Link className="tl" href="/atelier">
                  <span>{t("ueberUns")}</span>
                  <Ico n="pfeil" s={14} />
                  <Scrib />
                </Link>
              </div>
            </div>
            <button type="button" className="hero-replay" onClick={nochmal} data-snd="none">
              <Ico n="wiederholen" s={13} />
              <span>{t("introAnsehen")}</span>
            </button>
            {naechster && (
              <Link className="hero-next" href={naechster.href}>
                <i className="ping" />
                <span className="mute">{t("alsNaechstes")}</span>
                <b>{naechster.text}</b>
                <Ico n="pfeil" s={13} />
              </Link>
            )}
            <div className="hero-thumbs">
              <Link className="ht-l" href="/atelier">
                <span>{t("einblickeInsAtelier")}</span>
                <Ico n="pfeil" s={12} />
              </Link>
              <div className="ht-row" ref={reihe} onMouseEnter={() => halten(true)} onMouseLeave={() => halten(false)}>
                {plaetze.map((p, i) => (
                  <Link className="ht" href="/atelier" aria-label={t("atelierAnsehen")} key={i}>
                    <figure className="crop">
                      {p.vorher !== null && <Bild k={EINBLICKE[p.vorher]} sizes="172px" />}
                      <span className={clsx("ht-bild", p.vorher !== null && "is-neu")} key={p.jetzt}>
                        <Bild k={EINBLICKE[p.jetzt]} sizes="172px" />
                      </span>
                    </figure>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
