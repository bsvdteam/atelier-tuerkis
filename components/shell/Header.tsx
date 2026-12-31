"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Bild } from "@/components/ui/Bild";
import { Ico, type IcoName } from "@/components/ui/Ico";
import { Link, usePathname } from "@/i18n/navigation";
import { klangUmschalten, snd, useKlang } from "@/lib/client/klang";
import { browserfarbeSetzen, lookUmschalten, useLook } from "@/lib/client/look";
import type { KursKarte } from "@/lib/kurse";
import { Blume } from "./Blume";
import { Marke } from "./Marke";

type Menu = "kurse" | "angebot";
type Modus = "top" | "mini" | "pill";

export type HeaderDaten = {
  techniken: { href: string; name: string; farbe: string; datum: string }[];
  naechster: KursKarte | null;
  waHallo: string;
};

const MEHR: { href: string; farbe: string; key: string }[] = [
  { href: "/kreativwerkstatt", farbe: "bg-werkstatt", key: "werkstatt" },
  { href: "/kurse?art=saisonal", farbe: "bg-saison", key: "saison" },
  { href: "/kurse?art=spezial", farbe: "bg-spezial", key: "spezial" },
  { href: "/kurse?art=events", farbe: "bg-event", key: "events" },
  { href: "/kurse?fuer=gruppen", farbe: "bg-kartonage", key: "gruppen" },
];
const ANGEBOT: { href: string; ico: IcoName; key: string }[] = [
  { href: "/auszeit", ico: "blatt", key: "auszeit" },
  { href: "/raeume", ico: "tuer", key: "raeume" },
  { href: "/teams", ico: "koffer", key: "teams" },
  { href: "/gutscheine", ico: "geschenk", key: "gutscheine" },
];
// Handy-Menü: die vier Hauptwege gross, der Rest klein darunter
const HAUPT = ["kurse", "kreativwerkstatt", "shop", "atelier"];
const NEBEN = ["techniken", "auszeit", "raeume", "teams", "gutscheine", "anfrage"];
const gehoertZu = (pfad: string, basen: string[]) => basen.some((b) => pfad === b || pfad.startsWith(`${b}/`));

/** Kopfleiste mit drei Zuständen: offen (oben), kompakt (runterscrollen), Pille (hochscrollen). */
export function Header({ techniken, naechster, waHallo }: HeaderDaten) {
  const t = useTranslations("huelle");
  const pfad = usePathname();
  const [modus, setModus] = useState<Modus>("top");
  // Menüs merken sich die Seite, auf der sie geöffnet wurden: nach einem Wechsel sind sie zu.
  const [menuAuf, setMenuAuf] = useState<{ id: Menu; pfad: string } | null>(null);
  const [mobilAuf, setMobilAuf] = useState<string | null>(null);
  const menu = menuAuf?.pfad === pfad ? menuAuf.id : null;
  const mobil = mobilAuf === pfad;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const perKlick = useRef(false);
  const megaIn = useRef<HTMLDivElement>(null);
  const klang = useKlang();
  const look = useLook();
  useEffect(() => browserfarbeSetzen(look), [look]);

  useEffect(() => {
    // Richtung erst nach ein paar Pixeln am Stück: kein Flackern bei kleinem Ruckeln, langsames Scrollen zählt trotzdem.
    // Das Nachfedern am Seitenende (Safari) zählt nicht als Bewegung.
    const SCHWELLE = 6;
    const lesen = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return Math.min(Math.max(window.scrollY, 0), Math.max(max, 0));
    };
    let letzte = lesen();
    let anker = letzte;
    let runter = true;
    const scroll = () => {
      const y = lesen();
      if (y !== letzte && y > letzte !== runter) {
        runter = y > letzte;
        anker = letzte;
      }
      letzte = y;
      const weg = y - anker;
      setModus((m) => {
        if (y < 24) return "top";
        if (weg > SCHWELLE) return "mini";
        if (weg < -SCHWELLE) return "pill";
        return m === "top" ? "pill" : m;
      });
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);

  useEffect(() => {
    if (!menu && !mobil) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuAuf(null);
      setMobilAuf(null);
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [menu, mobil]);

  // Das Menü ist so hoch wie der offene Teil (Kurse oder Angebot) und gleitet beim Wechsel auf die neue Höhe.
  useEffect(() => {
    const box = megaIn.current;
    const teil = box?.querySelector<HTMLElement>(".mp.is-on");
    if (!box || !teil) return;
    const messen = () => box.style.setProperty("--mh", `${teil.offsetHeight}px`);
    messen();
    const beobachter = new ResizeObserver(messen);
    beobachter.observe(teil);
    return () => beobachter.disconnect();
  }, [menu]);

  useEffect(() => {
    if (!mobil) return;
    document.documentElement.classList.add("overflow-hidden");
    return () => document.documentElement.classList.remove("overflow-hidden");
  }, [mobil]);

  const oeffnen = (id: Menu | null) => {
    clearTimeout(timer.current);
    if (id && id !== menu) snd("open");
    setMenuAuf(id && { id, pfad });
  };
  // Der Klick gleich nach dem Überfahren schliesst das Menü nicht wieder. Erst ein zweiter Klick tut das.
  const klick = (id: Menu) => {
    const zu = menu === id && perKlick.current;
    perKlick.current = !zu;
    oeffnen(zu ? null : id);
  };
  const spaeter = (id: Menu | null, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (id !== menu) perKlick.current = false;
      oeffnen(id);
    }, ms);
  };
  const zuSanft = () => spaeter(null, 140);
  // Link auf die Seite, auf der man schon ist (z.B. anderer Kursfilter): Menü direkt schliessen
  const gleicheSeite = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    if (a && new URL(a.href).pathname === window.location.pathname) {
      oeffnen(null);
      setMobilAuf(null);
    }
  };

  const tuerkis = look === "tuerkis";
  const aktiv = {
    kurse: gehoertZu(pfad, ["/kurse", "/techniken", "/kreativwerkstatt", "/anfrage"]),
    shop: gehoertZu(pfad, ["/shop"]),
    atelier: gehoertZu(pfad, ["/atelier"]),
    angebot: gehoertZu(pfad, ["/auszeit", "/raeume", "/teams", "/gutscheine"]),
  };

  return (
    <header className={clsx("nav-wrap", menu ? "is-open is-pill" : mobil ? "is-mm is-pill" : `is-${modus}`)}>
      <div className="nav-bar">
        <nav
          className="nav"
          aria-label={t("hauptnavigation")}
          onMouseLeave={() => spaeter(null, 260)}
          // Nach einem Mausklick behält die Leiste den Fokus nicht, sonst klappt sie beim Runterscrollen nicht zu.
          onClick={(e) => e.detail > 0 && (e.target as HTMLElement).closest<HTMLElement>("a, button")?.blur()}
        >
          <div className="brand-w">
            <Link className="brand" href="/" aria-label={t("zurStartseite")} onMouseEnter={zuSanft}>
              <span className="mark-w">
                <svg className="mark-ring" viewBox="0 0 40 40" aria-hidden="true">
                  <circle className="r-bg" cx="20" cy="20" r="18.5" />
                  <circle className="r-fg" cx="20" cy="20" r="18.5" pathLength="1" />
                </svg>
                <Marke />
              </span>
              <span className="brand-text">
                <span className="brand-a">{t("nav.atelier")}</span>
                <span className="brand-b serif">{t("tuerkis")}</span>
              </span>
            </Link>
          </div>
          <div className="links">
            <button
              type="button"
              className={clsx("nl", aktiv.kurse && "is-active", menu === "kurse" && "is-on")}
              aria-expanded={menu === "kurse"}
              onMouseEnter={() => spaeter("kurse", 90)}
              onClick={() => klick("kurse")}
            >
              {t("nav.kurse")}
              <Ico n="chevronUnten" s={12} />
            </button>
            <Link className={clsx("nl", aktiv.shop && "is-active")} href="/shop" onMouseEnter={zuSanft}>
              {t("nav.shop")}
            </Link>
            <Link className={clsx("nl", aktiv.atelier && "is-active")} href="/atelier" onMouseEnter={zuSanft}>
              {t("nav.atelier")}
            </Link>
            <button
              type="button"
              className={clsx("nl", aktiv.angebot && "is-active", menu === "angebot" && "is-on")}
              aria-expanded={menu === "angebot"}
              onMouseEnter={() => spaeter("angebot", 90)}
              onClick={() => klick("angebot")}
            >
              {t("nav.angebot")}
              <Ico n="chevronUnten" s={12} />
            </button>
          </div>
          <div className="nav-end" onMouseEnter={zuSanft}>
            <button
              type="button"
              className={clsx("snd", klang && "is-on")}
              onClick={klangUmschalten}
              aria-label={t(klang ? "klangAusschalten" : "klangEinschalten")}
              aria-pressed={klang}
              data-snd="none"
            >
              <span className="snd-bars">
                <i />
                <i />
                <i />
                <i />
              </span>
            </button>
            <button
              type="button"
              className={clsx("snd thm", tuerkis && "is-tq")}
              onClick={(e) => lookUmschalten(e.currentTarget)}
              aria-label={t(tuerkis ? "zurPapierAnsicht" : "zurTuerkisAnsicht")}
              aria-pressed={tuerkis}
              data-snd="none"
            >
              <Blume />
            </button>
            <Link className="btn btn-tq btn-sm nav-cta" href="/kurse">
              <span>{t("kursFinden")}</span>
              <Ico n="pfeil" s={13} />
            </Link>
            <button
              type="button"
              className="menu-btn"
              aria-label={t(mobil ? "menueSchliessen" : "menueOeffnen")}
              aria-expanded={mobil}
              aria-controls="handy-menue"
              onClick={() => setMobilAuf(mobil ? null : pfad)}
            >
              <span className="burger" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
          <div className="mega" onMouseEnter={() => clearTimeout(timer.current)} onMouseLeave={() => spaeter(null, 260)} onClick={gleicheSeite}>
            <div className="mega-in" ref={megaIn}>
              <div className={clsx("mp mp-k", menu === "kurse" && "is-on")}>
                <div className="mcol">
                  <span className="label">{t("nav.techniken")}</span>
                  {techniken.map((x) => (
                    <Link className="ml" href={x.href} key={x.href}>
                      <i className="dot" style={{ background: x.farbe }} />
                      <span>{x.name}</span>
                      <small>{x.datum}</small>
                      <Ico n="pfeil" s={13} />
                    </Link>
                  ))}
                  <Link className="ml" href="/techniken">
                    <span className="mute">{t("alleTechniken")}</span>
                    <Ico n="pfeil" s={13} />
                  </Link>
                </div>
                <div className="mcol">
                  <span className="label">{t("mehrAlsTechniken")}</span>
                  {MEHR.map((x) => (
                    <Link className="ml" href={x.href} key={x.key}>
                      <i className={`dot ${x.farbe}`} />
                      <span className="ml-t">
                        <span>{t(`mehr.${x.key}.titel`)}</span>
                        <small>{t(`mehr.${x.key}.text`)}</small>
                      </span>
                      <Ico n="pfeil" s={13} />
                    </Link>
                  ))}
                </div>
                <div className="mcol">
                  <span className="label">{t("baldImAtelier")}</span>
                  {naechster && (
                    <Link className="mfeat" href={naechster.href}>
                      {naechster.bild ? (
                        <figure className="crop">
                          <Bild bild={naechster.bild} sizes="150px" />
                        </figure>
                      ) : (
                        <span className="tart min-h-[150px]" style={{ "--c": naechster.color }} />
                      )}
                      <span className="mfeat-b">
                        <span className="label">{t("alsNaechstes")}</span>
                        <b>{naechster.title}</b>
                        <span className="mfeat-m">
                          <span>{[naechster.datumKurz, naechster.t0].filter(Boolean).join(" · ")}</span>
                          {naechster.hasSeats && <span>{naechster.free}</span>}
                        </span>
                        <span className="tl">
                          <span>{t("ansehen")}</span>
                          <Ico n="pfeil" s={13} />
                        </span>
                      </span>
                    </Link>
                  )}
                  <Link className="ml mt-[10px]" href="/kurse">
                    <span>{t("alleTermine")}</span>
                    <Ico n="pfeil" s={13} />
                  </Link>
                </div>
              </div>
              <div className={clsx("mp mp-a", menu === "angebot" && "is-on")}>
                <div className="mcol">
                  <span className="label">{t("mehrImAtelier")}</span>
                  <div className="mbigs">
                    {ANGEBOT.map((x) => (
                      <Link className="mbig" href={x.href} key={x.key}>
                        <span className="mbig-i">
                          <Ico n={x.ico} s={20} />
                        </span>
                        <span>
                          <b>{t(`nav.${x.key}`)}</b>
                          <span>{t(`angebotText.${x.key}`)}</span>
                        </span>
                        <Ico n="pfeil" s={14} />
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="mcol">
                  <span className="label">{t("verschenken")}</span>
                  <Link className="mfeat mgift" href="/gutscheine">
                    <span className="mg-card">
                      <span className="mg-b" />
                      <span className="serif">{t("gutschein")}</span>
                      <small>{t("atelierTuerkis")}</small>
                    </span>
                    <span className="mfeat-b">
                      <span className="label">{t("geschenkidee")}</span>
                      <b>{t("geschenkText")}</b>
                      <span className="tl">
                        <span>{t("gutscheinGestalten")}</span>
                        <Ico n="pfeil" s={13} />
                      </span>
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>
      <div className="scrim" onMouseEnter={zuSanft} onClick={() => oeffnen(null)} aria-hidden="true" />
      {/* Handy und Tablet: Die Karte klappt unter der Kapsel auf. Sie bleibt im DOM, damit auch das Schliessen gleitet. */}
      <div className="mm-scrim" onClick={() => setMobilAuf(null)} aria-hidden="true" />
      <nav id="handy-menue" className="mm" aria-label={t("hauptnavigation")} inert={!mobil} onClick={gleicheSeite}>
        <ul className="mm-haupt">
          {HAUPT.map((x, i) => (
            <li style={{ "--i": i }} key={x}>
              <Link href={`/${x}`} aria-current={gehoertZu(pfad, [`/${x}`]) ? "page" : undefined}>
                <span className="serif">{t(`nav.${x}`)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mm-neben">
          {NEBEN.map((x, i) => (
            <li style={{ "--i": i + HAUPT.length }} key={x}>
              <Link href={`/${x}`} aria-current={gehoertZu(pfad, [`/${x}`]) ? "page" : undefined}>
                {t(`nav.${x}`)}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mm-fuss" style={{ "--i": HAUPT.length + NEBEN.length }}>
          <a className="btn btn-tq" href={waHallo} target="_blank" rel="noopener">
            <Ico n="whatsapp" s={15} />
            <span>{t("whatsappSchreiben")}</span>
          </a>
          <button
            type="button"
            className={clsx("mm-rund", klang && "is-on")}
            onClick={klangUmschalten}
            aria-label={t(klang ? "klangAusschalten" : "klangEinschalten")}
            aria-pressed={klang}
            data-snd="none"
          >
            <span className="snd-bars">
              <i />
              <i />
              <i />
              <i />
            </span>
          </button>
          <button
            type="button"
            className={clsx("mm-rund thm", tuerkis && "is-tq")}
            onClick={(e) => lookUmschalten(e.currentTarget)}
            aria-label={t(tuerkis ? "zurPapierAnsicht" : "zurTuerkisAnsicht")}
            aria-pressed={tuerkis}
            data-snd="none"
          >
            <Blume />
          </button>
        </div>
      </nav>
    </header>
  );
}
