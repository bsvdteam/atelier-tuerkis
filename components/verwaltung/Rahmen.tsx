"use client";

import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Marke } from "@/components/shell/Marke";
import { Ico, type IcoName } from "@/components/ui/Ico";
import { PERSONEN } from "@/lib/techniken";
import { abmelden } from "@/lib/verwaltung/aktionen";
import { useVerwaltung } from "./Verwaltung";

type Punkt = { href: string; key: string; ico: IcoName; kurz?: true; zahl?: number };

/** Seitenleiste, Kopfzeile und Inhaltsfläche der Verwaltung. */
export function Rahmen({ suchen, children }: { suchen: (q: string) => void; children: ReactNode }) {
  const t = useTranslations("verwaltung");
  const { store, email, heute, q, krume, laeuft } = useVerwaltung();
  const pfad = usePathname();
  const [schmal, setSchmal] = useState(false);
  // Die Zugänge heissen wie die Personen (elena@…, marianne@…).
  const ich = PERSONEN.find((p) => email.toLowerCase().startsWith(`${p.key}@`)) ?? PERSONEN[0];

  const gruppen: { titel?: string; punkte: Punkt[] }[] = [
    { punkte: [{ href: "/verwaltung", key: "uebersicht", ico: "haus" }] },
    {
      titel: "angebot",
      punkte: [
        { href: "/verwaltung/kurse", key: "kurse", kurz: true, ico: "kalender", zahl: store.courses.filter((c) => c.status === "on" && (!c.date || c.date >= heute)).length },
        { href: "/verwaltung/kreativwerkstatt", key: "werkstatt", kurz: true, ico: "pinsel", zahl: store.workshops.filter((w) => w.on && w.date >= heute).length },
      ],
    },
    { titel: "shop", punkte: [{ href: "/verwaltung/produkte", key: "produkte", ico: "etikett", zahl: store.products.length }] },
    {
      titel: "website",
      punkte: [
        { href: "/verwaltung/startbild", key: "startbild", ico: "bild" },
        { href: "/verwaltung/kontakt", key: "kontakt", ico: "sonne" },
      ],
    },
    { titel: "teilen", punkte: [{ href: "/verwaltung/posts", key: "posts", ico: "instagram" }] },
  ];
  const aktiv = (href: string) => (href === "/verwaltung" ? pfad === href : pfad.startsWith(href));
  const bereich = gruppen.flatMap((g) => g.punkte).find((p) => aktiv(p.href));

  return (
    <div className={clsx("ad", schmal && "sb-min")}>
      <aside className="sb">
        <div className="sb-brand">
          <Marke s={30} farbe="hell" />
          <span className="t">
            <b>Atelier Türkis</b>
            <small>{t("marke")}</small>
          </span>
        </div>
        <nav className="sb-nav" aria-label={t("nav.haupt")}>
          {gruppen.map((g, i) => (
            <div className="contents" key={i}>
              {g.titel && <span className="sb-sec">{t(`nav.${g.titel}`)}</span>}
              {g.punkte.map((p) => (
                <Link className={clsx("sb-i", aktiv(p.href) && "is-on")} href={p.href} title={t(`nav.${p.key}`)} aria-current={aktiv(p.href) ? "page" : undefined} key={p.href}>
                  <Ico n={p.ico} s={18} />
                  <span className={clsx("sb-l", p.kurz && "sb-lang")}>{t(`nav.${p.key}`)}</span>
                  {p.kurz && (
                    <span className="sb-l sb-kurz" aria-hidden="true">
                      {t(`nav.kurz.${p.key}`)}
                    </span>
                  )}
                  {p.zahl !== undefined && <span className="n">{p.zahl}</span>}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="sb-foot">
          <a className="sb-i" href="/" target="_blank">
            <Ico n="extern" s={18} />
            <span className="sb-l">{t("nav.ansehen")}</span>
          </a>
          <button type="button" className="sb-i sb-tg" onClick={() => setSchmal(!schmal)} aria-label={t("nav.leiste")} aria-expanded={!schmal}>
            <Ico n="chevronLinks" s={18} />
            <span className="sb-l">{t("nav.einklappen")}</span>
          </button>
          {email && (
            <form action={abmelden}>
              <button type="submit" className="sb-i">
                <Ico n="tuer" s={18} />
                <span className="sb-l">{t("anmeldung.abmelden")}</span>
              </button>
            </form>
          )}
          <div className="sb-user">
            <span className="av">
              <Image src={ich.photo} alt="" width={64} height={64} />
            </span>
            <span>
              {ich.name}
              <small>{t("person")}</small>
            </span>
          </div>
        </div>
      </aside>
      <div className="mn">
        <header className="tb">
          <nav className="crumbs" aria-label={t("nav.pfad")}>
            <Link href="/verwaltung">{t("marke")}</Link>
            <Ico n="chevronRechts" s={11} />
            {krume && bereich ? <Link href={bereich.href}>{t(`nav.${bereich.key}`)}</Link> : <b>{t(`nav.${bereich?.key ?? "uebersicht"}`)}</b>}
            {krume && (
              <>
                <Ico n="chevronRechts" s={11} />
                <b className="crumb-t">{krume}</b>
              </>
            )}
          </nav>
          <span className={clsx("tb-stand", laeuft && "is-on")} role="status">
            {laeuft && t("stand.speichert")}
          </span>
          <label className="search">
            <Ico n="suche" s={15} />
            <input type="search" placeholder={t("nav.suche")} aria-label={t("nav.suche")} value={q} onChange={(e) => suchen(e.target.value)} />
          </label>
          <a className="tb-site" href="/" target="_blank">
            <Ico n="extern" s={14} />
            <span>{t("nav.website")}</span>
          </a>
          {email && (
            <form action={abmelden} className="tb-aus">
              <button type="submit" className="tb-site" aria-label={t("anmeldung.abmelden")}>
                <Ico n="tuer" s={14} />
                <span>{t("anmeldung.abmelden")}</span>
              </button>
            </form>
          )}
        </header>
        {children}
      </div>
    </div>
  );
}
