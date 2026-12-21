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
  { href: "/anfrage", farbe: "bg-kartonage", key: "gruppen" },
];
const ANGEBOT: { href: string; ico: IcoName; key: string }[] = [
  { href: "/auszeit", ico: "blatt", key: "auszeit" },
  { href: "/raeume", ico: "tuer", key: "raeume" },
  { href: "/firmen", ico: "koffer", key: "firmen" },
  { href: "/gutscheine", ico: "geschenk", key: "gutscheine" },
];
const MOBIL = ["kurse", "kreativwerkstatt", "techniken", "shop", "atelier", "auszeit", "raeume", "firmen", "gutscheine", "anfrage"];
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
    angebot: gehoertZu(pfad, ["/auszeit", "/raeume", "/firmen", "/gutscheine"]),
  };

  return (
    <header className={clsx("nav-wrap", menu ? "is-open is-pill" : `is-${modus}`)}>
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
            <button type="button" className="menu-btn" aria-label={t("menueOeffnen")} aria-expanded={mobil} onClick={() => setMobilAuf(pfad)}>
              <Ico n="menue" s={18} />
            </button>
          </div>
          <div className="mega" onMouseEnter={() => clearTimeout(timer.current)} onMouseLeave={() => spaeter(null, 260)} onClick={gleicheSeite}>
            <div className="mega-in">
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
                      <span>{t(`mehr.${x.key}.titel`)}</span>
                      <small>{t(`mehr.${x.key}.text`)}</small>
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
                        <span className="mute text-[12px]">
                          {[naechster.datumKurz, naechster.t0, naechster.freeKlein].filter(Boolean).join(" · ")}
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
      {mobil && (
        <div className="sheet" role="dialog" aria-modal="true" aria-label={t("hauptnavigation")} onClick={gleicheSeite}>
          <div className="sheet-top">
            <Link className="brand" href="/">
              <Marke />
              <span className="brand-text">
                <span className="brand-a">{t("nav.atelier")}</span>
                <span className="brand-b serif">{t("tuerkis")}</span>
              </span>
            </Link>
            <button type="button" className="sheet-x" aria-label={t("menueSchliessen")} onClick={() => setMobilAuf(null)} autoFocus>
              <Ico n="schliessen" s={18} />
            </button>
          </div>
          <div>
            {MOBIL.map((x, i) => (
              <Link className="sheet-l" href={`/${x}`} style={{ "--i": i }} aria-current={gehoertZu(pfad, [`/${x}`]) ? "page" : undefined} key={x}>
                <span className="label">{String(i + 1).padStart(2, "0")}</span>
                <span className="serif">{t(`nav.${x}`)}</span>
              </Link>
            ))}
          </div>
          <div className="sheet-foot">
            <a className="btn btn-tq btn-block" href={waHallo} target="_blank" rel="noopener">
              <Ico n="whatsapp" s={15} />
              <span>{t("whatsappSchreiben")}</span>
            </a>
            <button type="button" className="btn btn-ghost btn-block" onClick={klangUmschalten} data-snd="none">
              <span>{t(klang ? "klangAn" : "klangAus")}</span>
            </button>
            <button type="button" className="btn btn-ghost btn-block" onClick={(e) => lookUmschalten(e.currentTarget)} data-snd="none">
              <span>{t(tuerkis ? "papierAnsicht" : "tuerkisAnsicht")}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
