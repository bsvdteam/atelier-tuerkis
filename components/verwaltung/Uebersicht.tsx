"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Ico, type IcoName } from "@/components/ui/Ico";
import { PERSONEN } from "@/lib/techniken";
import { datumsteile } from "@/lib/zeit";
import { BRAUCHT_DATUM } from "@/lib/verwaltung/vorlagen";
import { Flaeche, Leer, Zaehler } from "./bausteine";
import { startbildStand } from "./startbildStand";
import { useVerwaltung } from "./Verwaltung";

export function Uebersicht({ stunde }: { stunde: number }) {
  const t = useTranslations("verwaltung");
  const u = useTranslations("verwaltung.uebersicht");
  const d = useTranslations("daten");
  const { store, heute, tun } = useVerwaltung();

  const online = store.courses.filter((c) => c.status === "on" && (!c.date || c.date >= heute));
  const datiert = online.filter((c) => c.date).sort((a, b) => `${a.date}${a.t0}`.localeCompare(`${b.date}${b.t0}`));
  const naechste = datiert.slice(0, 5);
  const imShop = store.products.filter((p) => p.status === "on").length;
  const frei = naechste.reduce((n, c) => n + Math.max(0, c.total - c.booked), 0);

  const entwuerfe = store.courses.filter((c) => c.status !== "on");
  const fastVoll = datiert.filter((c) => c.total > 0 && c.total - c.booked <= 1);
  const ohneThema = store.workshops.filter((w) => w.on && w.date >= heute && !w.theme.trim()).length;
  const ohnePreis = datiert.filter((c) => c.kind !== "event" && BRAUCHT_DATUM.includes(c.kind) && !(parseFloat(c.pK) > 0));
  const namen = (l: { title: string }[]) => l.slice(0, 3).map((x) => x.title).join(", ") + (l.length > 3 ? " …" : "");
  const aufgaben = [
    entwuerfe.length > 0 && { titel: u("entwuerfe", { n: entwuerfe.length }), text: namen(entwuerfe), knopf: u("ansehen"), href: "/verwaltung/kurse?auswahl=entwurf" },
    fastVoll.length > 0 && { titel: u("fastVoll"), text: namen(fastVoll), knopf: u("pruefen"), href: "/verwaltung/kurse" },
    ohneThema > 0 && { titel: u("ohneThema"), text: u("ohneThemaText", { n: ohneThema }), knopf: u("planenKurz"), href: "/verwaltung/kreativwerkstatt" },
    ohnePreis.length > 0 && { titel: u("ohnePreis"), text: namen(ohnePreis), knopf: u("ergaenzen"), href: `/verwaltung/kurse/${ohnePreis[0].id}` },
  ].filter((x) => x !== false);

  const schnell: [IcoName, string, string][] = [
    ["kalender", "neuerKurs", "/verwaltung/kurse/neu"],
    ["etikett", "neuesProdukt", "/verwaltung/produkte/neu"],
    ["pinsel", "planen", "/verwaltung/kreativwerkstatt"],
  ];
  const bild = startbildStand(store.hero, heute);

  return (
    <Flaeche titel={t(`gruss.${stunde < 11 ? "morgen" : stunde < 18 ? "tag" : "abend"}`, { name: PERSONEN[0].name })} text={u("text")}>
      <div className="qa">
        {schnell.map(([ico, key, href]) => (
          <Link className="qa-b" href={href} key={key}>
            <span className="qa-i">
              <Ico n={ico} s={20} />
            </span>
            <span>
              <b>{u(key)}</b>
              <span>{u(`${key}Text`)}</span>
            </span>
          </Link>
        ))}
      </div>
      <div className="stats">
        {(
          [
            [online.length, u("kurseOnline", { n: online.length })],
            [frei, u("freiePlaetze")],
            [imShop, u("produkteImShop", { n: imShop })],
          ] as const
        ).map(([zahl, text]) => (
          <div className="stat" key={text}>
            <b>{zahl}</b>
            <span>{text}</span>
          </div>
        ))}
      </div>
      <div className="dg">
        <div className="card">
          <div className="card-h">
            <h3>{u("naechstes")}</h3>
            <Link className="lnk" href="/verwaltung/kurse">
              <span>{u("alleTermine")}</span>
              <Ico n="pfeil" s={13} />
            </Link>
          </div>
          {naechste.map((c) => {
            const x = datumsteile(c.date)!;
            const offen = c.total - c.booked;
            return (
              <div className="up" key={c.id}>
                <span className="up-d">
                  <b>{x.tag2}</b>
                  <small>{x.monatMittel}</small>
                </span>
                <Link className="up-t" href={`/verwaltung/kurse/${c.id}`}>
                  <b>{c.title}</b>
                  <small>{[c.t0 && d("vonBis", { von: c.t0, bis: c.t1 }), c.total > 0 ? (offen <= 0 ? t("plaetze.ausgebucht") : t("plaetze.noch", { n: offen })) : t("plaetze.ohne")].filter(Boolean).join(" · ")}</small>
                  {c.total > 0 && (
                    <span className="bar">
                      <i style={{ width: `${Math.round((c.booked / c.total) * 100)}%` }} />
                    </span>
                  )}
                </Link>
                {c.total > 0 && (
                  <Zaehler
                    anzeige={`${c.booked} / ${c.total}`}
                    minus={c.booked > 0 ? () => tun({ art: "kurs.plaetze", id: c.id, plus: -1 }) : null}
                    plus={offen > 0 ? () => tun({ art: "kurs.plaetze", id: c.id, plus: 1 }) : null}
                    textMinus={t("plaetze.frei")}
                    textPlus={t("plaetze.vergeben")}
                  />
                )}
              </div>
            );
          })}
          {naechste.length === 0 && (
            <Leer bild="kalender" titel={u("keineTermine")} text={u("keineTermineText")} klein>
              <Link className="btn btn-ghost btn-a" href="/verwaltung/kurse/neu">
                <span>{u("kursErfassen")}</span>
              </Link>
            </Leer>
          )}
        </div>
        <div className="stack">
          <div className="card">
            <div className="card-h">
              <h3>{u("aufmerksamkeit")}</h3>
            </div>
            {aufgaben.map((a) => (
              <div className="att" key={a.titel}>
                <Ico n="warnung" s={16} />
                <span>
                  <b>{a.titel}</b>
                  <span>{a.text}</span>
                </span>
                <Link className="btn btn-ghost btn-a btn-att ml-auto" href={a.href}>
                  <span>{a.knopf}</span>
                </Link>
              </div>
            ))}
            {aufgaben.length === 0 && <Leer bild="erledigt" titel={u("erledigt")} text={u("erledigtText")} klein />}
            <div className="att">
              <Ico n="info" s={16} />
              <span>
                <b>{u("tipp")}</b>
                <span>{u("tippText")}</span>
              </span>
            </div>
          </div>
          <div className="card hb-tile">
            <div className="card-h">
              <h3>{u("startbild")}</h3>
              <Link className="lnk" href="/verwaltung/startbild">
                <span>{u("aendern")}</span>
                <Ico n="pfeil" s={13} />
              </Link>
            </div>
            <Link className="hb-t" href="/verwaltung/startbild">
              <span className="hb-img">
                <StartbildKlein src={bild.jetzt.src} pos={bild.jetzt.pos} />
              </span>
              <span>
                <b>{bild.jetzt.name}</b>
                <small>{store.hero.auto ? u("wechselt", { monat: bild.monat, name: bild.danach.name }) : u("fest")}</small>
              </span>
            </Link>
          </div>
        </div>
      </div>
    </Flaeche>
  );
}

function StartbildKlein({ src, pos }: { src: string; pos: string }) {
  return <Image src={src} alt="" width={192} height={120} style={{ objectPosition: pos }} />;
}
